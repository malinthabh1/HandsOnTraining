/**
 * The practice Power Apps file: a canvas app (screens and controls with Power Fx formulas), the
 * data sources it uses, and the SharePoint list on the Gemba Walk site that holds its data.
 * Everything here is plain JSON, so it can be saved in localStorage and undone.
 */

/* ------------------------------------------------------------ SharePoint */

export type ColType = 'text' | 'note' | 'number' | 'date' | 'choice' | 'person' | 'yesno';
export const COL_TYPE_NAMES: Record<ColType, string> = {
  text: 'Single line of text',
  note: 'Multiple lines of text',
  number: 'Number',
  date: 'Date and time',
  choice: 'Choice',
  person: 'Person',
  yesno: 'Yes/No',
};
/** The column types SharePoint's “+ Add column” menu offers, in its order. */
export const ADD_TYPES: ColType[] = ['text', 'note', 'number', 'date', 'choice', 'person', 'yesno'];

export interface ListCol {
  /** Internal name: set when the column is created and never changes. Spaces become _x0020_. */
  name: string;
  /** Display name: what SharePoint and Power Apps show; can be renamed. */
  display: string;
  type: ColType;
  required?: boolean;
  choices?: string[];
  /** Added after the items were there, so the existing items have no value. */
  fresh?: boolean;
}

/** A cell: dates are serial day numbers (1 = 1 Jan 1900, as in Excel). */
export type Cell = string | number | boolean | null;
export type Item = Record<string, Cell>;

export type PermLevel = 'Read' | 'Edit' | 'Full control';
export interface Perm {
  who: string;
  level: PermLevel;
}

export interface SpList {
  name: string;
  site: string;
  cols: ListCol[];
  /** How many generated items the list starts with (IDs 1…base). */
  base: number;
  /** Changes to generated items, by ID. */
  edits: Record<string, Item>;
  /** Items added since, with their IDs. */
  added: Item[];
  removed: number[];
  perms: Perm[];
}

/* ----------------------------------------------------------- the app */

export type SourceKind = 'sharepoint' | 'users' | 'outlook' | 'sql' | 'dataverse';
export interface DataSource {
  name: string;
  kind: SourceKind;
  /** SharePoint: the list's internal column names when it was connected or last refreshed. */
  cols?: string[];
}
export const PREMIUM: SourceKind[] = ['sql', 'dataverse'];

export type CtrlType = 'label' | 'button' | 'textInput' | 'dropdown' | 'datePicker' | 'gallery' | 'form' | 'icon' | 'rect';
export const CTRL_NAMES: Record<CtrlType, string> = {
  label: 'Text label',
  button: 'Button',
  textInput: 'Text input',
  dropdown: 'Drop down',
  datePicker: 'Date picker',
  gallery: 'Vertical gallery',
  form: 'Edit form',
  icon: 'Icon',
  rect: 'Rectangle',
};
/** The name Power Apps gives a new control, before the number: Label1, Button1… */
export const CTRL_BASE: Record<CtrlType, string> = {
  label: 'Label',
  button: 'Button',
  textInput: 'TextInput',
  dropdown: 'Dropdown',
  datePicker: 'DatePicker',
  gallery: 'Gallery',
  form: 'Form',
  icon: 'Icon',
  rect: 'Rectangle',
};

/** A form's data card: one field, a card control and the input inside it. */
export interface Card {
  field: string;
  card: string;
  input: string;
}

export interface Ctrl {
  id: string;
  name: string;
  type: CtrlType;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Power Fx formulas by property name. A missing or empty property uses the control's default. */
  props: Record<string, string>;
  /** Gallery: the template's controls, positioned inside one row. */
  children?: Ctrl[];
  /** Form: its data cards, in order. */
  cards?: Card[];
}

export interface Screen {
  id: string;
  name: string;
  props: Record<string, string>;
  ctrls: Ctrl[];
}

export interface Version {
  n: number;
  when: string;
  note?: string;
}

export type ShareRole = 'User' | 'Co-owner';
export interface Share {
  who: string;
  role: ShareRole;
}

export interface PaApp {
  name: string;
  layout: 'phone' | 'tablet';
  screens: Screen[];
  /** App.OnStart */
  onStart: string;
  /** App.Formulas: named formulas, `name = formula;` */
  formulas: string;
  data: DataSource[];
  /** The SharePoint list on the Gemba Walk site (the site exists whether or not the app uses it). */
  list: SpList;
  theme: string;
  /** Saved versions, newest last. Empty until the first save. */
  versions: Version[];
  /** The published version, if any. */
  live: number | null;
  /** Changes since the last save. */
  unsaved: boolean;
  shares: Share[];
  invited: boolean;
  teams: string | null;
  description: string;
  rowLimit: number;
}

export const THEMES: Record<string, { primary: string; dark: string; tint: string }> = {
  Steel: { primary: '#3b6ea5', dark: '#28507c', tint: '#e8eff7' },
  Purple: { primary: '#742774', dark: '#561d56', tint: '#f3e9f3' },
  Teal: { primary: '#077d6e', dark: '#055c51', tint: '#e2f3f0' },
  Indigo: { primary: '#4f52b2', dark: '#3a3c87', tint: '#ecebf8' },
  Red: { primary: '#c4314b', dark: '#972437', tint: '#fbe9ec' },
  Orange: { primary: '#c75b12', dark: '#94430d', tint: '#fcefe5' },
};

export const PHONE = { w: 640, h: 1136 };
export const TABLET = { w: 1366, h: 768 };
export const screenSize = (a: PaApp) => (a.layout === 'tablet' ? TABLET : PHONE);

let seq = 0;
export const newId = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

export const isIdent = (s: string) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s);
/** SharePoint's internal name for a new column: spaces become _x0020_. */
export const internalName = (display: string) => display.trim().replace(/ /g, '_x0020_');

/* ------------------------------------------------------------ dates */

const MS_DAY = 86400000;
const EPOCH = Date.UTC(1899, 11, 30);
export const serial = (y: number, m: number, d: number) => Math.round((Date.UTC(y, m - 1, d) - EPOCH) / MS_DAY);
export const fromSerial = (n: number) => {
  const dt = new Date(EPOCH + Math.floor(n) * MS_DAY);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), wd: dt.getUTCDay() };
};
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const showDate = (n: number) => {
  const { y, m, d } = fromSerial(n);
  return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
};
/** The practice's “today”: the day after the latest Gemba walk in the data. */
export const TODAY = serial(2026, 12, 18);

/* ------------------------------------------------------------ helpers */

export const allCtrls = (a: PaApp): { ctrl: Ctrl; screen: Screen; parent: Ctrl | null }[] =>
  a.screens.flatMap((s) => s.ctrls.flatMap((c) => [{ ctrl: c, screen: s, parent: null as Ctrl | null }, ...(c.children ?? []).map((k) => ({ ctrl: k, screen: s, parent: c }))]));

export const findCtrl = (a: PaApp, name: string) => allCtrls(a).find((x) => x.ctrl.name === name);
export const findScreen = (a: PaApp, name: string) => a.screens.find((s) => s.name === name);
/** Every name in use: screens, controls, form cards and their inputs. */
export const usedNames = (a: PaApp) =>
  new Set([...a.screens.map((s) => s.name), ...allCtrls(a).flatMap(({ ctrl }) => [ctrl.name, ...(ctrl.cards ?? []).flatMap((c) => [c.card, c.input])])]);

export const nextName = (a: PaApp, base: string) => {
  const used = usedNames(a);
  let i = 1;
  while (used.has(`${base}${i}`)) i++;
  return `${base}${i}`;
};

export const mapCtrls = (a: PaApp, fn: (c: Ctrl) => Ctrl): PaApp => ({
  ...a,
  screens: a.screens.map((s) => ({ ...s, ctrls: s.ctrls.map((c) => fn(c.children ? { ...c, children: c.children.map(fn) } : c)) })),
});

export const latest = (a: PaApp) => a.versions[a.versions.length - 1]?.n ?? 0;
