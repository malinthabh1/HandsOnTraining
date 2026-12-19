/**
 * Power Apps Basics practice data: the Gemba Walk findings app at each stage of the course,
 * and the checks the modules share. Checks run the learner's formulas in a headless runtime,
 * so any formula that behaves right passes.
 */
import { ctrl, galleryTemplate, makeCards } from '../pa/controls';
import { ranPa, type PaEvent } from '../pa/ctx';
import { appIssues, checkFormula, colorOf, Fx, isRec, newRuntime, toText, USER, type FxRec, type FxVal } from '../pa/fx';
import { baseItems, FULL_COLS, LIST, listItems, newList } from '../pa/gemba';
import { allCtrls, COL_TYPE_NAMES, findCtrl, latest, newId, type Ctrl, type ListCol, type PaApp, type Screen } from '../pa/model';
import { renameEverywhere } from '../pa/rename';
import type { CheckResult } from './types';

export const APP_NAME = 'Gemba findings';
export const GROUP = 'Line supervisors';
export const COOWNER = 'Kasun Perera';
export { LIST, USER };

export const fail = (msg: string): CheckResult => ({ pass: false, msg });
export const ok: CheckResult = { pass: true };
export const all = (...checks: (() => CheckResult)[]): CheckResult => {
  for (const c of checks) {
    const r = c();
    if (!r.pass) return r;
  }
  return ok;
};
export const ran = (log: PaEvent[], name: string, test?: (d: string) => boolean) => ranPa(log, name, test);
const lc = (s: string) => s.toLowerCase();

/* ------------------------------------------------------------------ facts */

export const itemBy = (title: string) => baseItems().find((x) => x.Title === title)!;
export const FIRE = itemBy('Blocked fire exit');
export const CABLE = itemBy('Loose cable at L02');
export const LABEL5S = itemBy('Missing 5S label');

/* ------------------------------------------------------------------ building apps */

const screen = (name: string, ctrls: Ctrl[], props: Record<string, string> = {}): Screen => ({ id: newId('s'), name, props: { Fill: '', OnVisible: '', ...props }, ctrls });

const LIST_COLS = (): ListCol[] => FULL_COLS.map((c) => ({ ...c }));
/** The list as the course's Module 2 finds it: a Person column, and no Owner, DueDate or Status. */
const RAW_COLS = (): ListCol[] => [
  { name: 'Title', display: 'Title', type: 'text', required: true },
  { name: 'Area', display: 'Area', type: 'text' },
  { name: 'Severity', display: 'Severity', type: 'number' },
  { name: 'AuditDate', display: 'AuditDate', type: 'date' },
  { name: 'AssignedTo', display: 'Assigned To', type: 'person' },
];

function baseApp(name: string, cols: ListCol[], connected: boolean, screens: Screen[]): PaApp {
  const list = newList(cols);
  return {
    name,
    layout: 'phone',
    screens,
    onStart: '',
    formulas: '',
    data: connected ? [{ name: LIST, kind: 'sharepoint', cols: cols.map((c) => c.name) }] : [],
    list,
    theme: 'Steel',
    versions: [],
    live: null,
    unsaved: false,
    shares: [],
    invited: false,
    teams: null,
    description: '',
    rowLimit: 500,
  };
}

const header = (prefix: string, text: string, extra: Ctrl[] = []): Ctrl[] => [
  ctrl('rect', `${prefix}Bar`, 0, 0, { Fill: '' }, [640, 88]),
  ctrl('label', `${prefix}Title`, 24, 9, { Text: `"${text}"`, Size: '24', Color: 'Color.White', FontWeight: 'FontWeight.Semibold' }, [430, 70]),
  ...extra,
];

/** The three-screen app Power Apps builds from the list (Module 1). */
function fromDataScreens(app: PaApp): Screen[] {
  const fields = app.list.cols;
  const browse = screen('BrowseScreen1', [
    ctrl('rect', 'RectQuickActionBar1', 0, 0, { Fill: '' }, [640, 88]),
    ctrl('label', 'LblAppName1', 24, 9, { Text: '"GembaFindings"', Size: '24', Color: 'Color.White', FontWeight: 'FontWeight.Semibold' }, [430, 70]),
    ctrl('icon', 'IconSortUpDown1', 476, 12, { Icon: 'Icon.Sort', Color: 'Color.White', OnSelect: 'UpdateContext({SortDescending1: !SortDescending1})', AccessibleLabel: '"Sort items"' }, [64, 64]),
    ctrl('icon', 'IconNewItem1', 556, 12, { Icon: 'Icon.Add', Color: 'Color.White', OnSelect: 'NewForm(EditForm1); Navigate(EditScreen1, ScreenTransition.None)', AccessibleLabel: '"New item"' }, [64, 64]),
    ctrl('textInput', 'TextSearchBox1', 16, 104, { Placeholder: '"Search items"' }, [608, 70]),
    {
      ...ctrl(
        'gallery',
        'BrowseGallery1',
        0,
        190,
        {
          Items: 'SortByColumns(Filter(GembaFindings, StartsWith(Title, TextSearchBox1.Value)), "Title", If(SortDescending1, SortOrder.Descending, SortOrder.Ascending))',
          OnSelect: 'Navigate(DetailScreen1, ScreenTransition.None)',
        },
        [640, 946],
      ),
      children: galleryTemplate((b) => `${b}1`, 640).map((k) => {
        const text: Record<string, string> = { Title1: 'ThisItem.Title', Subtitle1: 'ThisItem.Area', Body1: 'ThisItem.Owner' };
        return k.name in text ? { ...k, props: { ...k.props, Text: text[k.name] } } : k;
      }),
    },
  ]);
  const detail = screen('DetailScreen1', [
    ctrl('rect', 'RectQuickActionBar2', 0, 0, { Fill: '' }, [640, 88]),
    ctrl('icon', 'IconBackarrow1', 8, 12, { Icon: 'Icon.ArrowLeft', Color: 'Color.White', OnSelect: 'Back()', AccessibleLabel: '"Back"' }, [64, 64]),
    ctrl('label', 'LblAppName2', 88, 9, { Text: '"Details"', Size: '24', Color: 'Color.White', FontWeight: 'FontWeight.Semibold' }, [380, 70]),
    ctrl('icon', 'IconDelete1', 476, 12, { Icon: 'Icon.Trash', Color: 'Color.White', OnSelect: 'Remove(GembaFindings, BrowseGallery1.Selected); Back()', AccessibleLabel: '"Delete item"' }, [64, 64]),
    ctrl('icon', 'IconEdit1', 556, 12, { Icon: 'Icon.Edit', Color: 'Color.White', OnSelect: 'EditForm(EditForm1); Navigate(EditScreen1, ScreenTransition.None)', AccessibleLabel: '"Edit item"' }, [64, 64]),
    { ...ctrl('form', 'DetailForm1', 0, 100, { DataSource: 'GembaFindings', Item: 'BrowseGallery1.Selected', DefaultMode: 'FormMode.View' }, [640, 1030]), cards: [] },
  ]);
  const edit = screen('EditScreen1', [
    ctrl('rect', 'RectQuickActionBar3', 0, 0, { Fill: '' }, [640, 88]),
    ctrl('icon', 'IconCancel1', 8, 12, { Icon: 'Icon.Cancel', Color: 'Color.White', OnSelect: 'ResetForm(EditForm1); Back()', AccessibleLabel: '"Cancel"' }, [64, 64]),
    ctrl('label', 'LblAppName3', 88, 9, { Text: '"Edit"', Size: '24', Color: 'Color.White', FontWeight: 'FontWeight.Semibold' }, [380, 70]),
    ctrl('icon', 'IconAccept1', 556, 12, { Icon: 'Icon.Check', Color: 'Color.White', OnSelect: 'SubmitForm(EditForm1)', AccessibleLabel: '"Save item"' }, [64, 64]),
    { ...ctrl('form', 'EditForm1', 0, 100, { DataSource: 'GembaFindings', Item: 'BrowseGallery1.Selected', OnSuccess: 'Back()' }, [640, 1030]), cards: [] },
  ]);
  const out = [browse, detail, edit];
  detail.ctrls[5].cards = makeCards({ ...app, screens: out }, fields);
  edit.ctrls[4].cards = makeCards({ ...app, screens: out }, fields);
  return out;
}

/** The well-named three-screen app the learner builds in Module 3 (Module 4 starts from it). */
function goodScreens(app: PaApp): Screen[] {
  const browse = screen('scrBrowse', [
    ...header('hdrBrowse', APP_NAME),
    ctrl('textInput', 'txtSearch', 16, 104, { Placeholder: '"Search area"' }, [370, 70]),
    ctrl('dropdown', 'drpStatus', 400, 104, { Items: '["Open", "In progress", "Closed"]', Default: '"Open"' }, [224, 70]),
    {
      ...ctrl('gallery', 'galFindings', 0, 190, { Items: 'GembaFindings', OnSelect: 'Navigate(scrDetail, ScreenTransition.Fade)' }, [640, 820]),
      children: [
        ctrl('rect', 'rectSeverity', 0, 0, { Fill: 'If(ThisItem.Severity >= 4, Color.Red, Color.Green)' }, [10, 156]),
        ctrl('label', 'lblTitle', 28, 16, { Text: 'ThisItem.Title', Size: '20', FontWeight: 'FontWeight.Semibold' }, [520, 44]),
        ctrl('label', 'lblSubtitle', 28, 66, { Text: 'ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")', Size: '16', Color: 'Color.Gray' }, [520, 40]),
        ctrl('label', 'lblOwner', 28, 106, { Text: 'ThisItem.Owner', Size: '14', Color: 'Color.Gray' }, [520, 36]),
        ctrl('icon', 'icoNext', 572, 50, { Icon: 'Icon.ChevronRight', OnSelect: 'Select(Parent)', AccessibleLabel: '"Open finding"' }, [52, 52]),
        ctrl('rect', 'rectLine', 0, 156, { Fill: 'Color.LightGray' }, [640, 2]),
      ],
    },
    ctrl('button', 'btnNew', 180, 1030, { Text: '"+ New"', OnSelect: 'NewForm(frmFinding); Navigate(scrEdit)' }, [280, 80]),
  ]);
  const detail = screen('scrDetail', [
    ...header('hdrDetail', 'Finding', [ctrl('icon', 'icoBack', 556, 12, { Icon: 'Icon.ArrowLeft', Color: 'Color.White', OnSelect: 'Back()', AccessibleLabel: '"Back"' }, [64, 64])]),
    { ...ctrl('form', 'frmDetail', 0, 100, { DataSource: 'GembaFindings', Item: 'galFindings.Selected', DefaultMode: 'FormMode.View' }, [640, 880]), cards: [] },
    ctrl('button', 'btnEdit', 24, 1010, { Text: '"Edit"', OnSelect: 'EditForm(frmFinding); Navigate(scrEdit)' }, [280, 80]),
  ]);
  const edit = screen('scrEdit', [
    ...header('hdrEdit', 'Edit finding'),
    { ...ctrl('form', 'frmFinding', 0, 100, { DataSource: 'GembaFindings', Item: 'galFindings.Selected', OnSuccess: 'Notify("Saved", NotificationType.Success); Back()' }, [640, 880]), cards: [] },
    ctrl('button', 'btnSave', 24, 1010, { Text: '"Save"', OnSelect: 'SubmitForm(frmFinding)' }, [280, 80]),
    ctrl('button', 'btnCancel', 336, 1010, { Text: '"Cancel"', OnSelect: 'ResetForm(frmFinding); Back()' }, [280, 80]),
  ]);
  const cols = app.list.cols;
  const nice: Record<string, string> = { Title: 'txtTitle', Area: 'txtArea', Severity: 'txtSeverity', AuditDate: 'dteAuditDate', Owner: 'txtOwner', DueDate: 'dteDueDate', Status: 'txtStatus' };
  (detail.ctrls[3] as Ctrl).cards = cols.map((c, i) => ({ field: c.name, card: `${c.name}_DataCard${i + 1}`, input: `DataCardValue${i + 1}` }));
  (edit.ctrls[2] as Ctrl).cards = cols.map((c) => ({ field: c.name, card: `${c.name}_DataCard`, input: nice[c.name] ?? `DataCardValue_${c.name}` }));
  return [browse, detail, edit];
}

const GALLERY_DONE = 'SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)';

/** Module 4's answers, built in: filtering, the Close button, the count, checks before saving. */
function finishScreens(s: Screen[]): Screen[] {
  const [b, d, e] = s;
  const browse: Screen = {
    ...b,
    ctrls: [
      ...b.ctrls.map((c) => (c.name === 'galFindings' ? { ...c, props: { ...c.props, Items: GALLERY_DONE } } : c)),
      ctrl('label', 'lblCount', 470, 1050, { Text: 'CountRows(galFindings.AllItems) & " open"', Size: '14', Color: 'Color.Gray' }, [160, 40]),
    ],
  };
  const detail: Screen = { ...d, ctrls: [...d.ctrls, ctrl('button', 'btnClose', 336, 1010, { Text: '"Close finding"', OnSelect: 'Patch(GembaFindings, galFindings.Selected, { Status: "Closed" }); Back()' }, [280, 80])] };
  const edit: Screen = {
    ...e,
    ctrls: e.ctrls.map((c) => (c.name === 'btnSave' ? { ...c, props: { ...c.props, OnSelect: 'If(IsBlank(txtTitle.Value), Notify("Enter a title", NotificationType.Error), SubmitForm(frmFinding))' } } : c)),
  };
  return [browse, detail, edit];
}

/** Rename controls the way an untidy app names them (Module 6 starts here). */
const MESSY: Record<string, string> = {
  scrBrowse: 'Screen1',
  scrDetail: 'Screen2',
  scrEdit: 'Screen3',
  galFindings: 'Gallery1_3',
  frmFinding: 'Form1',
  frmDetail: 'Form2',
  btnNew: 'Button1',
  btnSave: 'Button2',
  btnCancel: 'Button3',
  btnEdit: 'Button4',
  btnClose: 'Button5',
  txtSearch: 'TextInput1',
  drpStatus: 'Dropdown1',
  lblCount: 'Label7',
  hdrBrowseTitle: 'Label1',
};

export type Stage = 'fromData' | 'list' | 'blank' | 'screens' | 'built' | 'messy';

export function buildApp(stage: Stage): PaApp {
  switch (stage) {
    case 'fromData': {
      const a = baseApp('GembaFindings', LIST_COLS(), true, []);
      return { ...a, screens: fromDataScreens(a), unsaved: true };
    }
    case 'list':
      return { ...baseApp(APP_NAME, RAW_COLS(), false, [screen('Screen1', [])]), versions: [{ n: 1, when: '15 Dec 2026, 10:20' }] };
    case 'blank':
      return { ...baseApp(APP_NAME, LIST_COLS(), true, [screen('Screen1', [])]), versions: [{ n: 1, when: '15 Dec 2026, 10:20' }] };
    case 'screens': {
      const a = baseApp(APP_NAME, LIST_COLS(), true, []);
      return { ...a, screens: goodScreens(a), versions: [{ n: 1, when: '15 Dec 2026, 10:20' }, { n: 2, when: '16 Dec 2026, 09:12' }], live: null };
    }
    case 'built': {
      const a = baseApp(APP_NAME, LIST_COLS(), true, []);
      const screens = finishScreens(goodScreens(a)).map((s) => ({
        ...s,
        ctrls: s.ctrls.map((c) =>
          c.name === 'lblCount' ? { ...c, props: { ...c.props, Text: 'CountRows(GembaFindings) & " findings"' } } : c.name === 'icoBack' ? { ...c, props: { ...c.props, AccessibleLabel: '' } } : c,
        ),
      }));
      return {
        ...a,
        screens,
        versions: [
          { n: 1, when: '12 Dec 2026, 11:30' },
          { n: 2, when: '15 Dec 2026, 17:05' },
          { n: 3, when: '16 Dec 2026, 09:12' },
        ],
        live: 2,
        unsaved: true,
      };
    }
    case 'messy': {
      const a = baseApp(APP_NAME, LIST_COLS(), true, []);
      let app: PaApp = { ...a, screens: finishScreens(goodScreens(a)) };
      app = {
        ...app,
        onStart: 'ClearCollect(colAll, GembaFindings)',
        screens: app.screens.map((s) =>
          s.name === 'scrBrowse'
            ? { ...s, ctrls: s.ctrls.map((c) => (c.name === 'galFindings' ? { ...c, props: { ...c.props, Items: 'SortByColumns(Filter(colAll, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)' } } : c)) }
            : s,
        ),
      };
      for (const [from, to] of Object.entries(MESSY)) app = renameEverywhere(app, from, to);
      return {
        ...app,
        versions: [{ n: 1, when: '2 Dec 2026, 14:10' }, { n: 2, when: '9 Dec 2026, 16:45' }],
        live: 2,
        shares: [
          { who: 'Nimali Silva', role: 'User' },
          { who: 'Ruwan Jayasinghe', role: 'User' },
        ],
      };
    }
  }
}

/* ------------------------------------------------------------------ harness */

/** A runtime to try the learner's app: type, pick, tap, and read back the list. */
export class Try {
  fx: Fx;
  error: string | null = null;
  constructor(app: PaApp) {
    this.fx = new Fx(app, newRuntime(app));
    try {
      this.fx.start();
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    }
  }
  get app() {
    return this.fx.app;
  }
  get rt() {
    return this.fx.rt;
  }
  refresh() {
    this.fx = new Fx(this.fx.app, this.fx.rt);
  }
  type(name: string, v: FxVal) {
    this.fx.rt.inputs[name] = v;
    this.refresh();
  }
  pick(gal: string, id: number) {
    this.fx.rt.gal[gal] = `id:${id}`;
    this.refresh();
  }
  go(screenName: string) {
    this.fx.rt.screen = screenName;
  }
  /** Tap a control: run its OnSelect. Returns an error message, or null. */
  tap(name: string, prop = 'OnSelect'): string | null {
    const x = findCtrl(this.fx.app, name);
    if (!x) return `There’s no control named ${name}.`;
    const src = x.ctrl.props[prop];
    if (!src?.trim()) return `${name}.${prop} is empty.`;
    try {
      this.fx.run(src, { screen: x.screen.name, self: name, parent: x.parent?.name ?? null, row: x.parent ? this.fx.selected(x.parent) : x.ctrl.type === 'gallery' ? this.fx.selected(x.ctrl) : null });
      this.refresh();
      return null;
    } catch (e) {
      this.refresh();
      return e instanceof Error ? e.message : String(e);
    }
  }
  val(name: string, prop: string, row?: FxRec | null): FxVal | Error {
    try {
      return this.fx.prop(name, prop, row);
    } catch (e) {
      return e instanceof Error ? e : new Error(String(e));
    }
  }
  items(gal: string): FxRec[] {
    const g = findCtrl(this.fx.app, gal)?.ctrl;
    if (!g) return [];
    try {
      return this.fx.items(g);
    } catch {
      return [];
    }
  }
  item(id: number) {
    return listItems(this.fx.app.list).find((x) => Number(x.ID) === id);
  }
}

/* ------------------------------------------------------------------ finders */

export const screenByName = (a: PaApp, n: string) => a.screens.find((s) => lc(s.name) === lc(n));
export const ctrlsOn = (a: PaApp, n: string) => screenByName(a, n)?.ctrls ?? [];
export const galleryOn = (a: PaApp, s: string) => ctrlsOn(a, s).find((c) => c.type === 'gallery');
export const formOn = (a: PaApp, s: string) => ctrlsOn(a, s).find((c) => c.type === 'form' && !/FormMode\.View/.test(c.props.DefaultMode ?? ''));
const tappable = (c: Ctrl) => (c.type === 'button' || c.type === 'icon' || c.type === 'rect' || c.type === 'label') && !!c.props.OnSelect?.trim() && c.props.OnSelect.trim() !== 'Select(Parent)';
/** Formula errors in one property, as the formula bar would show. */
export function propError(a: PaApp, c: Ctrl, prop: string): string | null {
  const x = findCtrl(a, c.name);
  return checkFormula(a, c.props[prop] ?? '', { owner: c.name, prop, inGallery: x?.parent?.name ?? null, inForm: c.type === 'form' });
}
/** A property as text ('' if it has an error). */
const txt = (t: Try, name: string, prop: string, row?: FxRec | null) => {
  const v = t.val(name, prop, row);
  if (v instanceof Error) return '';
  try {
    return toText(v);
  } catch {
    return '';
  }
};

/* ------------------------------------------------------------------ checks: Module 1 */

export function checkSaved(a: PaApp, name = APP_NAME): CheckResult {
  if (!a.versions.length) return fail('Save the app: Ctrl + S, or Save on the command bar.');
  if (a.name.trim() !== name) return fail(`Name the app ${name}: Settings › General › Name (it’s ${a.name} now), then save it again.`);
  if (a.unsaved) return fail('There are changes that aren’t saved yet. Press Ctrl + S.');
  return ok;
}

/* ------------------------------------------------------------------ checks: Module 2 (SharePoint) */

export function checkNoPerson(a: PaApp): CheckResult {
  const p = a.list.cols.find((c) => c.type === 'person' || c.type === 'choice');
  if (p) return fail(`Delete the ${p.display} column (${COL_TYPE_NAMES[p.type]}): click its header › Column settings › Delete. Keep to Text, Number and Date.`);
  return ok;
}
export function checkCol(a: PaApp, name: string, type: 'text' | 'number' | 'date'): CheckResult {
  const typeName = { text: 'Single line of text', number: 'Number', date: 'Date and time' }[type];
  const c = a.list.cols.find((x) => lc(x.name) === lc(name));
  if (!c) {
    const spaced = a.list.cols.find((x) => lc(x.name.replace(/_x0020_/g, '')) === lc(name));
    if (spaced) return fail(`${spaced.display} was created with a space, so its internal name is ${spaced.name}, and that never changes. Delete it and add the column as ${name}, with no space. You can rename the display name later.`);
    return fail(`Add a ${name} column (${typeName}): + Add column in the list.`);
  }
  if (c.type !== type) return fail(`${c.display} is a ${COL_TYPE_NAMES[c.type]} column. Delete it and add ${name} as ${typeName}.`);
  return ok;
}
export const checkListCols = (a: PaApp) =>
  all(
    () => checkNoPerson(a),
    () => checkCol(a, 'Owner', 'text'),
    () => checkCol(a, 'DueDate', 'date'),
    () => checkCol(a, 'Status', 'text'),
  );
export function checkConnected(a: PaApp): CheckResult {
  const d = a.data.find((x) => x.name === LIST);
  if (!d) return fail('Connect the list: Data pane › Add data › SharePoint › Gemba Walk › GembaFindings.');
  const missing = a.list.cols.filter((c) => d.cols && !d.cols.includes(c.name));
  if (missing.length) return fail(`The app doesn’t know these columns yet: ${missing.map((c) => c.display).join(', ')}. Data pane › GembaFindings › … › Refresh.`);
  return ok;
}

/* ------------------------------------------------------------------ checks: Module 3 (screens & controls) */

export function checkScreens(a: PaApp): CheckResult {
  for (const n of ['scrBrowse', 'scrDetail', 'scrEdit']) if (!screenByName(a, n)) return fail(n === 'scrBrowse' ? 'Rename Screen1 to scrBrowse: double-click it in the tree view.' : `Add a screen named ${n}: New screen, then rename it in the tree view.`);
  if (lc(a.screens[0].name) !== 'scrbrowse') return fail('Put scrBrowse first in the tree view: the first screen is the one the app opens on.');
  return ok;
}
export function checkGallery(a: PaApp): CheckResult {
  const g = galleryOn(a, 'scrBrowse');
  if (!g) return fail('Insert a vertical gallery on scrBrowse: + Insert › Vertical gallery.');
  if (g.name !== 'galFindings') return fail(`Rename ${g.name} to galFindings in the tree view.`);
  const e = propError(a, g, 'Items');
  if (e) return fail(`galFindings.Items: ${e}`);
  if (!/GembaFindings/.test(g.props.Items ?? '')) return fail('Set galFindings.Items to GembaFindings: pick Items in the formula bar.');
  if (!new Try(a).items('galFindings').length) return fail('galFindings shows no findings. Check its Items formula.');
  return ok;
}
const rowOf = (t: Try, id: number) => t.fx.rows().find((r) => r.id === id)!;
export function checkSubtitle(a: PaApp): CheckResult {
  const g = galleryOn(a, 'scrBrowse');
  if (!g) return fail('Insert the galFindings gallery first.');
  const t = new Try(a);
  const row = rowOf(t, Number(FIRE.ID));
  const texts = (g.children ?? []).filter((k) => k.type === 'label').map((k) => txt(t, k.name, 'Text', row));
  if (texts.some((s) => s.includes('Sewing') && s.includes('10 Dec'))) return ok;
  if (texts.some((s) => s.includes('Sewing') && /10\/12|46366/.test(s))) return fail('The date shows as a number or in the long form. Use Text(ThisItem.DueDate, "d mmm") to show 10 Dec.');
  const sub = (g.children ?? []).find((k) => /Subtitle/i.test(k.name));
  if (sub) return fail(`Set ${sub.name}’s Text to \`ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")\`.`);
  return fail('Set the subtitle label’s Text to `ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")`.');
}
export function checkSeverityBar(a: PaApp): CheckResult {
  const g = galleryOn(a, 'scrBrowse');
  if (!g) return fail('Insert the galFindings gallery first.');
  const t = new Try(a);
  const hi = rowOf(t, Number(FIRE.ID));
  const lo = rowOf(t, Number(LABEL5S.ID));
  const rects = (g.children ?? []).filter((k) => k.type === 'rect');
  for (const r of rects) {
    const a1 = t.val(r.name, 'Fill', hi);
    const b1 = t.val(r.name, 'Fill', lo);
    if (colorOf(a1 as FxVal) === '#ff0000' && colorOf(b1 as FxVal) === '#008000') return ok;
  }
  if (!rects.some((r) => !/Separator|Line/i.test(r.name))) return fail('Select galFindings’ first row (the pencil icon, or a control in it), then + Insert › Rectangle: it goes into the template.');
  return fail('Set the rectangle’s Fill to `If(ThisItem.Severity >= 4, Color.Red, Color.Green)`.');
}
export function checkNavigate(a: PaApp): CheckResult {
  const g = galleryOn(a, 'scrBrowse');
  if (!g?.props.OnSelect?.trim()) return fail('Set galFindings.OnSelect to `Navigate(scrDetail, ScreenTransition.Fade)`.');
  const t = new Try(a);
  t.go(a.screens[0].name);
  const e = t.tap(g.name);
  if (e) return fail(`galFindings.OnSelect: ${e}`);
  if (lc(t.rt.screen) !== 'scrdetail') return fail('Tapping a finding should open scrDetail: `Navigate(scrDetail, ScreenTransition.Fade)`.');
  const back = ctrlsOn(t.app, 'scrDetail').filter(tappable).find((c) => /Back\(\)/.test(c.props.OnSelect));
  if (!back) return fail('Add a back icon or button on scrDetail with OnSelect `Back()`.');
  const e2 = t.tap(back.name);
  if (e2) return fail(`${back.name}.OnSelect: ${e2}`);
  if (lc(t.rt.screen) !== lc(a.screens[0].name)) return fail(`${back.name} should go back to scrBrowse with \`Back()\`.`);
  return ok;
}
export function checkForm(a: PaApp): CheckResult {
  const f = formOn(a, 'scrEdit');
  if (!f) return fail('Insert an edit form on scrEdit: + Insert › Edit form.');
  if (f.name !== 'frmFinding') return fail(`Rename ${f.name} to frmFinding in the tree view.`);
  for (const p of ['DataSource', 'Item']) {
    const e = propError(a, f, p);
    if (e) return fail(`frmFinding.${p}: ${e}`);
  }
  if (!/GembaFindings/.test(f.props.DataSource ?? '')) return fail('Set frmFinding.DataSource to GembaFindings.');
  const t = new Try(a);
  t.pick('galFindings', Number(CABLE.ID));
  const it = t.val('frmFinding', 'Item');
  if (!isRec(it as FxVal) || (it as FxRec).id !== Number(CABLE.ID)) return fail('Set frmFinding.Item to `galFindings.Selected`, so it shows the finding that was tapped.');
  if (!(f.cards ?? []).some((c) => c.field === 'Title')) return fail('frmFinding needs the Title field: Edit fields › + Add field.');
  return ok;
}
export function checkNewButton(a: PaApp): CheckResult {
  const btns = ctrlsOn(a, 'scrBrowse').filter(tappable).filter((c) => /NewForm/.test(c.props.OnSelect));
  if (!btns.length) return fail('Add a + New button on scrBrowse with OnSelect `NewForm(frmFinding); Navigate(scrEdit)`.');
  const t = new Try(a);
  t.go(a.screens[0].name);
  const e = t.tap(btns[0].name);
  if (e) return fail(`${btns[0].name}.OnSelect: ${e}`);
  if (t.rt.forms.frmFinding !== 'new') return fail(`${btns[0].name} should put frmFinding in new mode: \`NewForm(frmFinding)\`.`);
  if (lc(t.rt.screen) !== 'scredit') return fail(`${btns[0].name} should then open scrEdit: \`; Navigate(scrEdit)\`.`);
  return ok;
}
/** Tap + New, type a title, tap Save. */
function trySave(a: PaApp, title: string) {
  const t = new Try(a);
  t.go(a.screens[0].name);
  const nb = ctrlsOn(a, 'scrBrowse').filter(tappable).find((c) => /NewForm/.test(c.props.OnSelect));
  if (nb) t.tap(nb.name);
  else t.rt.forms.frmFinding = 'new';
  const f = findCtrl(t.app, 'frmFinding')?.ctrl;
  const titleCard = f?.cards?.find((c) => c.field === 'Title');
  if (titleCard && title) t.type(titleCard.input, title);
  const save = ctrlsOn(a, 'scrEdit').filter(tappable).find((c) => /SubmitForm|If\(/.test(c.props.OnSelect));
  const before = t.app.list.added.length;
  const e = save ? t.tap(save.name) : 'no save button';
  return { t, save, e, added: t.app.list.added.length > before };
}
export function checkSaveButton(a: PaApp): CheckResult {
  const f = formOn(a, 'scrEdit');
  if (!f || f.name !== 'frmFinding') return fail('Add the frmFinding form first.');
  const { t, save, e, added } = trySave(a, 'Test finding');
  if (!save) return fail('Add a Save button on scrEdit with OnSelect `SubmitForm(frmFinding)`.');
  if (e) return fail(`${save.name}.OnSelect: ${e}`);
  if (!added) return fail(`${save.name} didn’t save the new finding. ${t.rt.formErr.frmFinding ?? 'Use `SubmitForm(frmFinding)`.'}`);
  if (!f.props.OnSuccess?.trim()) return fail('Set frmFinding.OnSuccess to `Notify("Saved", NotificationType.Success); Back()`.');
  if (t.rt.notice?.type !== 'Success') return fail('frmFinding.OnSuccess should tell people it saved: `Notify("Saved", NotificationType.Success)`.');
  if (lc(t.rt.screen) === 'scredit') return fail('After saving, go back: add `; Back()` to frmFinding.OnSuccess.');
  return ok;
}

/* ------------------------------------------------------------------ checks: Module 4 (Power Fx) */

export function checkWelcome(a: PaApp): CheckResult {
  const t = new Try(a);
  const want = `Hello, ${USER.FullName}`;
  const labels = ctrlsOn(a, 'scrBrowse').filter((c) => c.type === 'label');
  if (labels.some((l) => txt(t, l.name, 'Text') === want)) return ok;
  const close = labels.find((l) => /User\(\)/.test(l.props.Text ?? ''));
  if (close) return fail(`${close.name} shows “${txt(t, close.name, 'Text')}”. Use \`"Hello, " & User().FullName\`.`);
  return fail('Add a label on scrBrowse with Text `"Hello, " & User().FullName`.');
}

/** The findings with this status whose area starts with this text, in the list as it is now. */
export function expectedFindings(a: PaApp, status: string, area: string) {
  return listItems(a.list).filter((x) => x.Status === status && String(x.Area ?? '').toLowerCase().startsWith(area.toLowerCase()));
}
export function checkGalleryFilter(a: PaApp, gal = 'galFindings', search = 'txtSearch', drop = 'drpStatus'): CheckResult {
  const g = findCtrl(a, gal)?.ctrl;
  if (!g) return fail(`There’s no gallery named ${gal}.`);
  const e = propError(a, g, 'Items');
  if (e) return fail(`${gal}.Items: ${e}`);
  const cases: [string, string][] = [
    ['Open', 'Se'],
    ['In progress', ''],
  ];
  for (const [status, area] of cases) {
    const t = new Try(a);
    t.type(drop, status);
    t.type(search, area);
    const got = t.items(gal);
    const w = t.fx.warns.get(`${gal}.Items`);
    if (w?.length) return fail(`${gal}.Items has a delegation warning: ${w[0].msg} Use = and StartsWith, which SharePoint can run.`);
    const want = expectedFindings(t.app, status, area);
    const ids = new Set(got.map((r) => r.id));
    if (got.length !== want.length || want.some((x) => !ids.has(Number(x.ID))))
      return fail(
        area
          ? `With “${status}” picked and “${area}” typed in the search box, ${gal} should show ${want.length} findings but shows ${got.length}. Filter by Status = drpStatus.Selected.Value and StartsWith(Area, txtSearch.Value).`
          : `With “${status}” picked, ${gal} should show ${want.length} findings but shows ${got.length}. Filter by Status = drpStatus.Selected.Value and StartsWith(Area, txtSearch.Value).`,
      );
    const due = got.map((r) => toNumSafe(r.f.DueDate));
    if (due.some((d, i) => i && d < due[i - 1])) return fail(`Sort ${gal} by due date, soonest first: wrap it in \`SortByColumns(…, "DueDate", SortOrder.Ascending)\`.`);
  }
  return ok;
}
const toNumSafe = (v: FxVal) => (v && typeof v === 'object' && v.k === 'date' ? v.n : Number(v));

export function checkCloseButton(a: PaApp): CheckResult {
  const btn = ctrlsOn(a, 'scrDetail').filter(tappable).find((c) => /Patch/.test(c.props.OnSelect));
  if (!btn) return fail('Add a Close button on scrDetail with OnSelect `Patch(GembaFindings, galFindings.Selected, { Status: "Closed" })`.');
  const t = new Try(a);
  t.pick('galFindings', Number(CABLE.ID));
  t.go('scrDetail');
  const e = t.tap(btn.name);
  if (e) return fail(`${btn.name}.OnSelect: ${e}`);
  if (t.item(Number(CABLE.ID))?.Status !== 'Closed') return fail(`${btn.name} should set the finding’s Status to "Closed": \`{ Status: "Closed" }\`.`);
  return ok;
}
export function checkCount(a: PaApp): CheckResult {
  const t = new Try(a);
  const n = t.items('galFindings').length;
  const labels = ctrlsOn(a, 'scrBrowse').filter((c) => c.type === 'label');
  const hit = labels.find((l) => txt(t, l.name, 'Text') === `${n} open`);
  if (hit) {
    const w = t.fx.warns.get(`${hit.name}.Text`);
    return w?.length ? fail(`${hit.name}: ${w[0].msg}`) : ok;
  }
  const near = labels.find((l) => /CountRows/.test(l.props.Text ?? ''));
  if (near) {
    const w = t.fx.warns.get(`${near.name}.Text`);
    if (w?.length) return fail(`${near.name} counts the whole list, which can’t be delegated. Count what the gallery shows: \`CountRows(galFindings.AllItems) & " open"\`.`);
    return fail(`${near.name} shows “${txt(t, near.name, 'Text')}”. It should show “${n} open”: \`CountRows(galFindings.AllItems) & " open"\`.`);
  }
  return fail('Add a label on scrBrowse named lblCount with Text `CountRows(galFindings.AllItems) & " open"`.');
}
export function checkValidation(a: PaApp): CheckResult {
  const save = ctrlsOn(a, 'scrEdit').filter(tappable).find((c) => /SubmitForm/.test(c.props.OnSelect));
  if (!save) return fail('The Save button on scrEdit needs `SubmitForm(frmFinding)` in its OnSelect.');
  if (!/IsBlank|Notify/.test(save.props.OnSelect)) return fail(`Check the title before saving: ${save.name}.OnSelect \`If(IsBlank(txtTitle.Value), Notify("Enter a title", NotificationType.Error), SubmitForm(frmFinding))\`.`);
  const empty = trySave(a, '');
  if (empty.e) return fail(`${save.name}.OnSelect: ${empty.e}`);
  if (empty.added) return fail(`${save.name} saved a finding with no title.`);
  if (empty.t.rt.notice?.type !== 'Error') return fail(`With no title, ${save.name} should show an error: \`Notify("Enter a title", NotificationType.Error)\`.`);
  const full = trySave(a, 'Oil on the floor');
  if (full.e) return fail(`${save.name}.OnSelect: ${full.e}`);
  if (!full.added) return fail(`With a title, ${save.name} should still save: the third part of the If is \`SubmitForm(frmFinding)\`.`);
  return ok;
}

/* ------------------------------------------------------------------ checks: Module 5 (test, publish, share) */

export function checkPreviewSave(a: PaApp, log: PaEvent[]): CheckResult {
  if (!ran(log, 'preview')) return fail('Play the app: Preview (▶) or F5.');
  if (!a.list.added.length) return fail('In Preview, tap + New, type a title and save it.');
  return ok;
}
export function checkClean(a: PaApp, log: PaEvent[]): CheckResult {
  if (!ran(log, 'checker')) return fail('Open App checker: the stethoscope on the command bar.');
  const issues = appIssues(a);
  const e = issues.find((i) => i.kind === 'error');
  if (e) return fail(`Fix the error in ${e.owner}.${e.prop}: ${e.msg}`);
  const w = issues.find((i) => i.kind === 'warning');
  if (w) return fail(`Fix the delegation warning in ${w.owner}.${w.prop}. Count what the gallery shows: \`CountRows(galFindings.AllItems) & " open"\`.`);
  const acc = issues.find((i) => i.kind === 'accessibility');
  if (acc) return fail(`Give ${acc.owner} an AccessibleLabel, such as "Back".`);
  return ok;
}
export function checkPublished(a: PaApp): CheckResult {
  if (a.unsaved) return fail('Save your changes first: Ctrl + S.');
  if (a.live !== latest(a)) return fail(`Version ${latest(a)} is saved but not live. Click Publish, then Publish this version.`);
  return ok;
}
export function checkShared(a: PaApp, coOwner = true): CheckResult {
  const g = a.shares.find((s) => s.who === GROUP);
  if (!g) return fail(`Share the app with the ${GROUP} group: Share, then type ${GROUP}.`);
  if (g.role !== 'User') return fail(`${GROUP} only need to use the app: make them a User, not a Co-owner.`);
  if (!a.invited) return fail('Tick “Send an email invitation to new users” when you share, so they get the link.');
  if (coOwner) {
    const c = a.shares.find((s) => s.role === 'Co-owner');
    if (!c) return fail(`Add a co-owner, such as ${COOWNER}, so the app doesn’t depend on you: Share, tick Co-owner.`);
  }
  return ok;
}
export function checkListAccess(a: PaApp): CheckResult {
  const p = a.list.perms.find((x) => x.who === GROUP);
  if (!p) return fail(`Give ${GROUP} access to the GembaFindings list in SharePoint: Settings › List permissions › Grant permissions.`);
  if (p.level === 'Read') return fail(`${GROUP} can only read the list, so they can’t log findings. Give them Edit.`);
  return ok;
}
export function checkTeams(a: PaApp): CheckResult {
  if (!a.teams) return fail('Add the app to Teams: Publish › Add to Teams, then pick the channel.');
  return ok;
}

/* ------------------------------------------------------------------ checks: Module 6 (good practice) */

const PREFIX: Record<string, [string, string]> = {
  gallery: ['gal', 'galFindings'],
  form: ['frm', 'frmFinding'],
  button: ['btn', 'btnSave'],
  textInput: ['txt', 'txtSearch'],
  dropdown: ['drp', 'drpStatus'],
};
export function checkNames(a: PaApp): CheckResult {
  for (const s of a.screens) if (!/^scr[A-Z]/.test(s.name)) return fail(`Rename ${s.name} with the scr prefix, such as scrBrowse: double-click it in the tree view.`);
  for (const { ctrl: c, parent } of allCtrls(a)) {
    if (parent) continue;
    const p = PREFIX[c.type];
    if (p && !new RegExp(`^${p[0]}[A-Z]`).test(c.name)) return fail(`Rename ${c.name} with the ${p[0]} prefix, such as ${p[1]}.`);
  }
  const lbl = allCtrls(a).find(({ ctrl: c, parent }) => !parent && c.type === 'label' && /^Label\d/.test(c.name));
  if (lbl) return fail(`Rename ${lbl.ctrl.name} with the lbl prefix, such as lblCount.`);
  const e = appIssues(a).find((i) => i.kind === 'error');
  if (e) return fail(`${e.owner}.${e.prop} has an error: ${e.msg}`);
  return ok;
}
export function checkLoadLess(a: PaApp): CheckResult {
  if (/Collect\s*\(\s*\w+\s*,\s*GembaFindings\s*\)/.test(a.onStart)) return fail('App.OnStart copies the whole list into a collection. Delete that ClearCollect: read GembaFindings directly.');
  const g = allCtrls(a).find(({ ctrl: c }) => c.type === 'gallery' && !c.name.startsWith('Browse'))?.ctrl;
  if (!g) return ok;
  if (!/GembaFindings/.test(g.props.Items ?? '')) return fail(`${g.name}.Items reads a collection. Use GembaFindings instead, so the filter runs in SharePoint and the data stays current.`);
  const t = new Try(a);
  t.items(g.name);
  const w = t.fx.warns.get(`${g.name}.Items`);
  if (w?.length) return fail(`${g.name}.Items: ${w[0].msg}`);
  const e = propError(a, g, 'Items');
  if (e) return fail(`${g.name}.Items: ${e}`);
  return ok;
}
export function checkDescribed(a: PaApp): CheckResult {
  if (a.description.trim().length < 30) return fail('Write a short description: Settings › General › Description. Say what the app does, who owns it and which list it uses.');
  return ok;
}

