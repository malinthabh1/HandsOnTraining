/** The desktop-app commands of the Word practice: each works on the model, then the page is drawn again. */
import { type Block, type Para, type Run, type StyleDef, type WordDoc } from './model';
import { headings, sections } from './model';
import { captions, ctlArg, hfOwner, insertBreak, inspect, LIST_NAME, sectionAt, setSection, sortTable, styleDef, styleOfPara, textToTable, THEMES, updateFields } from './plus';

export interface PlusApi {
  doc: () => WordDoc;
  commit: (d: WordDoc, undoable?: boolean) => void;
  cmd: (name: string, detail?: string) => void;
  say: (m: string) => void;
  open: (name: string, arg?: string) => void;
  /** Model indexes of the first and last block the selection touches */
  range: () => { from: number; to: number; collapsed: boolean };
  /** Insert a field at the caret, in the page, header or footer */
  insertRun: (r: Run) => void;
  inHf: () => boolean;
  toggleCodes: () => void;
  codes: () => boolean;
}

/** Update a style from the paragraph at the caret, and take the hand formatting off that paragraph. */
export function matchStyle(doc: WordDoc, at: number, name: string): WordDoc | null {
  const b = doc.blocks[at];
  if (b?.k !== 'p') return null;
  const lead = b.runs.find((r) => r.t.trim() && !r.field);
  if (!lead) return null;
  const patch: StyleDef = {};
  if (lead.b !== undefined) patch.b = lead.b;
  if (lead.i !== undefined) patch.i = lead.i;
  if (lead.color) patch.color = lead.color;
  if (lead.size) patch.size = lead.size;
  if (lead.font) patch.font = lead.font;
  if (b.after !== undefined) patch.after = b.after;
  const plain = (r: Run): Run => {
    const { b: _b, i: _i, color: _c, size: _s, font: _f, ...rest } = r;
    return rest;
  };
  return {
    ...doc,
    styles: { ...doc.styles, [name]: { ...doc.styles?.[name], ...patch } },
    blocks: doc.blocks.map((x, i) => (i === at && x.k === 'p' && styleOfPara(x) === name ? { ...x, runs: x.runs.map(plain), after: undefined } : x)),
  };
}

const noUndef = (d: WordDoc): WordDoc => ({ ...d, blocks: d.blocks.map((b) => (b.k === 'p' && 'after' in b && b.after === undefined ? (({ after: _a, ...r }) => r)(b) as Para : b)) });

/** Run a desktop-app command. Returns false when the name isn't one of them. */
export function plusRun(name: string, arg: string | undefined, api: PlusApi): boolean {
  const d = api.doc();
  const at = api.range();
  const sec = sectionAt(d, at.from);
  const done = (next: WordDoc, detail = arg) => {
    api.commit(next);
    api.cmd(name, detail);
    return true;
  };
  switch (name) {
    case 'dlg': {
      const [n, a] = (arg ?? '').split('|');
      api.open(n, a);
      return true;
    }
    case 'theme': {
      if (!THEMES.some((t) => t.name === arg)) return true;
      return done({ ...d, theme: arg });
    }
    case 'styleMatch': {
      const next = matchStyle(d, at.from, arg ?? 'Normal');
      if (!next) {
        api.say('Click in a paragraph with the look you want first.');
        return true;
      }
      api.say(`The ${arg} style now matches your selection.`);
      return done(noUndef(next));
    }
    case 'numbering':
      api.say(d.numbered ? 'Heading numbering removed.' : 'Headings are numbered by their level: 1, 1.1, 1.2, 2…');
      return done({ ...d, numbered: !d.numbered }, d.numbered ? 'off' : 'on');
    case 'secBreak': {
      if (api.inHf()) {
        api.say('Click in the document text first.');
        return true;
      }
      api.say(arg === 'col' ? 'Column break inserted.' : 'Section break inserted. The new section can have its own layout, header and page numbers.');
      return done(insertBreak(d, at.from, arg as 'next'));
    }
    case 'secLandscape': {
      const p = sections(d)[sec].p;
      if (!!p.landscape === (arg === 'landscape')) return true;
      return done(setSection(d, sec, { landscape: arg === 'landscape' }), `${arg}|${sec + 1}`);
    }
    case 'hfFirst': {
      const on = !sections(d)[sec].p.first;
      api.say(on ? 'Different First Page is on: the first page of this section has no header or footer.' : 'Different First Page is off.');
      return done(setSection(d, sec, { first: on }), on ? 'on' : 'off');
    }
    case 'hfLink': {
      if (sec === 0) {
        api.say('This is the first section: there is no previous section to link to.');
        return true;
      }
      const s = sections(d)[sec].p;
      const own = sections(d)[hfOwner(d, sec)].p;
      api.say(s.link ? 'This section now has its own header and footer.' : 'This section uses the previous section’s header and footer.');
      return done(setSection(d, sec, s.link ? { link: false, header: own.header, footer: own.footer } : { link: true }), s.link ? 'off' : 'on');
    }
    case 'field': {
      const kind = arg as Run['field'];
      if (kind === 'styleref' && !headings(d.blocks).length) {
        api.say('StyleRef needs a Heading 1 in the document.');
        return true;
      }
      api.insertRun({ t: '', field: kind, ...(kind === 'date' ? { arg: 'd MMMM yyyy' } : {}) });
      api.cmd('field', arg);
      return true;
    }
    case 'codes':
      api.toggleCodes();
      api.cmd('codes', api.codes() ? 'off' : 'on');
      return true;
    case 'updateFields': {
      if (arg !== 'all' && at.collapsed) {
        api.say('Select the fields first: Ctrl + A selects everything, then F9 updates every field.');
        return true;
      }
      api.say('Fields updated.');
      return done(updateFields(d), 'all');
    }
    case 'cc': {
      if (api.inHf()) {
        api.say('Click in the document text first.');
        return true;
      }
      api.insertRun({ t: arg === 'check' ? '☐' : '', field: 'cc', arg: ctlArg({ type: arg as 'text', title: '', ...(arg === 'list' ? { items: [] } : arg === 'date' ? { fmt: 'd MMM yyyy' } : {}) }) });
      api.cmd('cc', arg);
      api.say('Control added. Developer > Properties gives it a title and its choices.');
      return true;
    }
    case 'qpInsert': {
      const p = d.parts?.find((x) => x.name === arg);
      if (!p) return true;
      const b = d.blocks[at.to];
      const empty = b?.k === 'p' && !b.runs.length;
      const i = empty ? at.to : Math.min(at.to + 1, d.blocks.length);
      return done({ ...d, blocks: [...d.blocks.slice(0, i), ...structuredClone(p.blocks), ...d.blocks.slice(empty ? i + 1 : i)] });
    }
    case 'textToTable': {
      const picked = d.blocks.slice(at.from, at.to + 1);
      if (!picked.some((b) => b.k === 'p' && b.runs.some((r) => r.t.includes('\t')))) {
        api.say('Select the lines of tab-separated text first.');
        return true;
      }
      return done(textToTable(d, at.from, at.to));
    }
    case 'tNoBreak':
    case 'tFit': {
      const t = d.blocks[at.from];
      if (t?.k !== 'table') {
        api.say('Click in a table first.');
        return true;
      }
      const k = name === 'tNoBreak' ? 'noBreak' : 'fit';
      return done({ ...d, blocks: d.blocks.map((b): Block => (b === t ? { ...t, [k]: !t[k] } : b)) }, t[k] ? 'off' : 'on');
    }
    case 'sort': {
      const [c, dir, h] = (arg ?? '').split('|');
      const t = d.blocks[at.from];
      if (t?.k !== 'table') return true;
      return done({ ...d, blocks: d.blocks.map((b): Block => (b === t ? sortTable(t, Number(c), dir === 'desc', h !== '0') : b)) });
    }
    case 'mergeKind':
      return done({ ...d, merge: { ...(d.merge ?? { skip: [] }), kind: arg as 'letters' } });
    case 'mergeSource':
      if (!d.merge?.kind) {
        api.say('Start with Start Mail Merge > Letters.');
        return true;
      }
      api.say(`Connected to ${LIST_NAME}: 5 people. Edit Recipient List lets you leave some out.`);
      return done({ ...d, merge: { ...d.merge, source: LIST_NAME } }, LIST_NAME);
    case 'mergeField': {
      if (!d.merge?.source) {
        api.say('Connect the list first: Select Recipients > Use an Existing List.');
        return true;
      }
      api.insertRun({ t: '', field: 'merge', arg });
      api.cmd('mergeField', arg);
      return true;
    }
    case 'final':
      api.say(d.final ? 'Mark as Final is off.' : 'Marked as final. Anyone can still choose Edit Anyway: it only discourages editing.');
      return done({ ...d, final: !d.final }, d.final ? 'off' : 'on');
    case 'label':
      return done({ ...d, label: arg });
    case 'stopProtect': {
      const { protect: _p, ...rest } = d;
      api.say('Protection stopped: the document can be edited again.');
      return done(rest as WordDoc);
    }
    case 'inspectDoc':
      api.cmd('inspect', JSON.stringify(inspect(d)));
      api.open('inspect');
      return true;
    default:
      return false;
  }
}

/** Caption choices for the Cross-reference dialog. */
export const refTargets = (doc: WordDoc, label: string) => captions(doc).filter((c) => c.label === label);

/** Save a style from the Modify or New Style dialog. */
export const saveStyle = (doc: WordDoc, name: string, def: StyleDef): WordDoc => {
  const base = styleDef({ ...doc, styles: undefined }, name);
  const own = Object.fromEntries(Object.entries(def).filter(([k, v]) => v !== undefined && base[k as keyof StyleDef] !== v)) as StyleDef;
  return { ...doc, styles: { ...doc.styles, [name]: own } };
};
