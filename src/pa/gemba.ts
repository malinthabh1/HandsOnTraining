/**
 * The GembaFindings list: a year of Gemba walk findings from a garment plant, 2,140 items in
 * the order they were logged. The newest are still open, so a formula that only sees the
 * first 500 rows (one that isn't delegated) misses every one of them.
 */
import { serial, type Cell, type Item, type ListCol, type SpList } from './model';

export const LIST = 'GembaFindings';
export const SITE = 'Gemba Walk';
export const ITEMS = 2140;

export const AREAS = ['Cutting', 'Sewing', 'Finishing', 'Washing', 'Packing', 'Stores'];
export const STATUSES = ['Open', 'In progress', 'Closed'];
export const OWNERS = ['Kasun Perera', 'Nimali Silva', 'Ruwan Jayasinghe', 'Dilini Fernando', 'Tharindu Bandara', 'Chamari Wijesinghe'];
const TITLES = [
  'Oil spill near machine',
  'Fire extinguisher overdue',
  'Broken needle guard',
  'Unlabelled chemical bottle',
  'Poor lighting at table 4',
  'Scissors not tethered',
  'Waste bin overflowing',
  'First aid box incomplete',
  'Emergency light not working',
  'Cartons stacked too high',
  'Wet floor without sign',
  'Missing eye guard',
  'Damaged pallet in aisle',
  'Exposed socket',
  'PPE not worn',
  'Dust on lamp covers',
  'Blocked electrical panel',
  'Leaking steam pipe',
  'Sharp edge on cutting table',
  'Spare parts not sorted',
  'Notice board out of date',
  'Thread cones on the floor',
  'Chair with broken back',
  'Fan guard missing',
  'Fabric rolls blocking exit',
];

/** The canonical columns, in list order. */
export const FULL_COLS: ListCol[] = [
  { name: 'Title', display: 'Title', type: 'text', required: true },
  { name: 'Area', display: 'Area', type: 'text' },
  { name: 'Severity', display: 'Severity', type: 'number' },
  { name: 'AuditDate', display: 'AuditDate', type: 'date' },
  { name: 'Owner', display: 'Owner', type: 'text' },
  { name: 'DueDate', display: 'DueDate', type: 'date' },
  { name: 'Status', display: 'Status', type: 'text' },
];

/** The last items: the ones the training deck shows, all open. */
const LATEST: [string, string, number, [number, number], [number, number], string][] = [
  ['Blocked fire exit', 'Sewing', 5, [12, 3], [12, 10], 'Kasun Perera'],
  ['Loose cable at L02', 'Sewing', 4, [12, 5], [12, 12], 'Nimali Silva'],
  ['Trolleys in walkway', 'Cutting', 3, [12, 8], [12, 15], 'Ruwan Jayasinghe'],
  ['Missing 5S label', 'Finishing', 2, [12, 11], [12, 18], 'Dilini Fernando'],
  ['Fire extinguisher blocked', 'Stores', 5, [12, 14], [12, 17], 'Tharindu Bandara'],
  ['Needle box left open', 'Sewing', 2, [12, 15], [12, 22], 'Kasun Perera'],
  ['Chemical without label', 'Washing', 4, [12, 16], [12, 19], 'Chamari Wijesinghe'],
  ['Cartons blocking the panel', 'Packing', 3, [12, 17], [12, 24], 'Nimali Silva'],
];

let cache: Item[] | null = null;

/** The generated items, with every canonical column filled in. */
export function baseItems(): Item[] {
  if (cache) return cache;
  let s = 20261204;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  const first = serial(2026, 1, 5);
  const last = serial(2026, 12, 2);
  const n = ITEMS - LATEST.length;
  const out: Item[] = [];
  const cutoff = serial(2026, 11, 20);
  for (let i = 0; i < n; i++) {
    const audit = first + Math.floor(((last - first) * i) / n);
    const sev = 1 + Math.floor(rnd() * 5);
    const due = audit + (sev >= 4 ? 3 : 7 + Math.floor(rnd() * 8));
    const r = rnd();
    const status = due < cutoff ? (r < 0.985 ? 'Closed' : 'In progress') : r < 0.45 ? 'Open' : r < 0.75 ? 'In progress' : 'Closed';
    out.push({
      ID: i + 1,
      Title: TITLES[Math.floor(rnd() * TITLES.length)],
      Area: AREAS[Math.floor(rnd() * AREAS.length)],
      Severity: sev,
      AuditDate: audit,
      Owner: OWNERS[Math.floor(rnd() * OWNERS.length)],
      DueDate: due,
      Status: status,
    });
  }
  LATEST.forEach(([title, area, sev, a, d, owner], i) =>
    out.push({ ID: n + i + 1, Title: title, Area: area, Severity: sev, AuditDate: serial(2026, a[0], a[1]), Owner: owner, DueDate: serial(2026, d[0], d[1]), Status: 'Open' }),
  );
  cache = out;
  return out;
}

/** The list's items as SharePoint holds them now: its own columns only, with every change applied. */
export function listItems(l: SpList): Item[] {
  const removed = new Set(l.removed);
  const rows: Item[] = [];
  const shape = (src: Item, generated: boolean): Item => {
    const r: Item = { ID: src.ID };
    for (const c of l.cols) {
      const v = generated && c.fresh ? null : (src[c.name] ?? null);
      r[c.name] = c.type === 'person' && generated && v === null ? OWNERS[Number(src.ID) % OWNERS.length] : v;
    }
    return r;
  };
  for (const it of baseItems().slice(0, l.base)) {
    if (removed.has(Number(it.ID))) continue;
    const ed = l.edits[String(it.ID)];
    rows.push(shape(ed ? { ...it, ...ed } : it, true));
    if (ed) for (const c of l.cols) if (c.name in ed) rows[rows.length - 1][c.name] = ed[c.name];
  }
  for (const it of l.added) if (!removed.has(Number(it.ID))) rows.push(shape(it, false));
  return rows;
}

export const nextItemId = (l: SpList) => Math.max(l.base, ...l.added.map((x) => Number(x.ID))) + 1;

/** Write one item's changed fields (an edit of a generated item, or of an added one). */
export function writeItem(l: SpList, id: number, change: Item): SpList {
  if (id > l.base) return { ...l, added: l.added.map((x) => (Number(x.ID) === id ? { ...x, ...change } : x)) };
  return { ...l, edits: { ...l.edits, [String(id)]: { ...(l.edits[String(id)] ?? {}), ...change } } };
}

export function addItem(l: SpList, item: Item): [SpList, number] {
  const id = nextItemId(l);
  return [{ ...l, added: [...l.added, { ...item, ID: id }] }, id];
}

export const removeItem = (l: SpList, id: number): SpList => ({ ...l, removed: [...l.removed, id] });

export const cellText = (c: ListCol, v: Cell) => (v === null || v === undefined || v === '' ? '' : c.type === 'yesno' ? (v ? 'Yes' : 'No') : String(v));

export function newList(cols: ListCol[]): SpList {
  return {
    name: LIST,
    site: SITE,
    cols,
    base: ITEMS,
    edits: {},
    added: [],
    removed: [],
    perms: [
      { who: 'Gemba Walk Owners', level: 'Full control' },
      { who: 'Gemba Walk Members', level: 'Edit' },
      { who: 'Gemba Walk Visitors', level: 'Read' },
    ],
  };
}
