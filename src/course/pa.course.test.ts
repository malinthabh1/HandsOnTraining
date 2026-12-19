import { describe, expect, it } from 'vitest';
import { makePaCtx, type PaEvent } from '../pa/ctx';
import { makeCards, mapTemplate, newCtrl } from '../pa/controls';
import { appIssues, checkFormula, Fx, newRuntime, renameRefs } from '../pa/fx';
import { addItem, LIST, listItems } from '../pa/gemba';
import { findCtrl, internalName, latest, newId, type Ctrl, type CtrlType, type ListCol, type PaApp } from '../pa/model';
import { renameEverywhere } from '../pa/rename';
import { PA } from '.';
import { CABLE, COOWNER, GROUP, Try } from './paData';
import type { PaModule } from './types';

const mod = (id: string) => PA.find((m) => m.id === id)!;

/** A learner in Power Apps Studio, at the level of the app model (what the editor's commands do). */
class Learner {
  a: PaApp;
  log: PaEvent[] = [];
  answers: Record<string, number> = {};
  constructor(public m: PaModule) {
    this.a = m.build();
  }
  cmd(name: string, detail?: string) {
    this.log.push({ type: 'cmd', name, detail });
  }
  check(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    return t.check(makePaCtx(this.a, this.log, this.answers));
  }
  answerAll(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    t.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
  /* SharePoint */
  addCol(display: string, type: ListCol['type']) {
    this.a = { ...this.a, list: { ...this.a.list, cols: [...this.a.list.cols, { name: internalName(display), display, type, fresh: true }] } };
  }
  dropCol(name: string) {
    this.a = { ...this.a, list: { ...this.a.list, cols: this.a.list.cols.filter((c) => c.name !== name) } };
  }
  grant(who: string, level: 'Read' | 'Edit') {
    this.a = { ...this.a, list: { ...this.a.list, perms: [...this.a.list.perms.filter((p) => p.who !== who), { who, level }] } };
  }
  /* Studio */
  connect() {
    this.a = { ...this.a, data: [...this.a.data.filter((d) => d.name !== LIST), { name: LIST, kind: 'sharepoint', cols: this.a.list.cols.map((c) => c.name) }] };
  }
  rename(from: string, to: string) {
    this.a = renameEverywhere(this.a, from, to);
  }
  newScreen(name: string) {
    this.a = { ...this.a, screens: [...this.a.screens, { id: newId('s'), name, props: { Fill: '', OnVisible: '' }, ctrls: [] }] };
  }
  insert(screen: string, type: CtrlType, name?: string, props: Record<string, string> = {}): string {
    const c = newCtrl(this.a, type, 20, 200);
    const placed: Ctrl = { ...c, props: { ...c.props, ...props } };
    this.a = { ...this.a, screens: this.a.screens.map((s) => (s.name === screen ? { ...s, ctrls: [...s.ctrls, placed] } : s)) };
    if (name) this.rename(c.name, name);
    return name ?? c.name;
  }
  insertInGallery(gal: string, type: CtrlType, props: Record<string, string>): string {
    const c = newCtrl(this.a, type, 0, 0);
    this.edit(gal, (g) => ({ ...g, children: [...(g.children ?? []), { ...c, props: { ...c.props, ...props } }] }));
    return c.name;
  }
  edit(name: string, f: (c: Ctrl) => Ctrl) {
    const fix = (c: Ctrl): Ctrl => (c.name === name ? f(c) : c.children ? { ...c, children: c.children.map(fix) } : c);
    this.a = { ...this.a, screens: this.a.screens.map((s) => ({ ...s, ctrls: s.ctrls.map(fix) })), unsaved: true };
  }
  set(name: string, prop: string, src: string) {
    this.edit(name, (c) => {
      const next = { ...c, props: { ...c.props, [prop]: src } };
      return c.type === 'gallery' && prop === 'Items' && src === LIST && c.children ? { ...next, children: mapTemplate(c.children, this.a.list.cols) } : next;
    });
  }
  formSource(name: string) {
    const fx = new Fx(this.a, newRuntime(this.a));
    this.edit(name, (f) => ({ ...f, props: { ...f.props, DataSource: LIST }, cards: makeCards(this.a, fx.knownCols()) }));
  }
  save(name?: string) {
    this.a = { ...this.a, name: name ?? this.a.name, versions: [...this.a.versions, { n: latest(this.a) + 1, when: 'now' }], unsaved: false };
    this.cmd('save');
  }
  publish() {
    this.a = { ...this.a, live: latest(this.a) };
  }
  share(list: { who: string; role: 'User' | 'Co-owner' }[]) {
    this.a = { ...this.a, shares: [...this.a.shares.filter((s) => !list.some((x) => x.who === s.who)), ...list], invited: true };
  }
  /** Build Module 3's three screens, as a learner would, on a blank connected app. */
  buildScreens() {
    this.rename('Screen1', 'scrBrowse');
    this.newScreen('scrDetail');
    this.newScreen('scrEdit');
    const g = this.insert('scrBrowse', 'gallery', 'galFindings');
    this.set(g, 'Items', LIST);
    const sub = findCtrl(this.a, g)!.ctrl.children!.find((k) => /^Subtitle/.test(k.name))!.name;
    this.set(sub, 'Text', 'ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")');
    this.insertInGallery(g, 'rect', { Fill: 'If(ThisItem.Severity >= 4, Color.Red, Color.Green)' });
    this.set(g, 'OnSelect', 'Navigate(scrDetail, ScreenTransition.Fade)');
    this.insert('scrDetail', 'icon', 'icoBack', { Icon: 'Icon.ArrowLeft', OnSelect: 'Back()', AccessibleLabel: '"Back"' });
    const f = this.insert('scrEdit', 'form', 'frmFinding');
    this.formSource(f);
    this.set(f, 'Item', 'galFindings.Selected');
    this.insert('scrBrowse', 'button', 'btnNew', { Text: '"+ New"', OnSelect: 'NewForm(frmFinding); Navigate(scrEdit)' });
    this.insert('scrEdit', 'button', 'btnSave', { Text: '"Save"', OnSelect: 'SubmitForm(frmFinding)' });
    this.set(f, 'OnSuccess', 'Notify("Saved", NotificationType.Success); Back()');
  }
}

/** Every task fails on the fresh app (except those that need nothing), then passes once solved. */
function freshFails(m: PaModule) {
  const l = new Learner(m);
  for (const t of m.tasks) expect(l.check(t.id).pass, `${m.id}/${t.id} should fail on the fresh app`).toBe(false);
}

describe('Power Apps course', () => {
  it('has seven modules, each failing on its fresh app', () => {
    expect(PA.map((m) => m.id)).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']);
    for (const m of PA) freshFails(m);
  });

  it('starting apps have no formula errors (Module 5 has its planned issues)', () => {
    for (const m of PA) {
      const issues = appIssues(m.build());
      expect(issues.filter((i) => i.kind === 'error'), m.id).toEqual([]);
      if (m.id !== 'c5') expect(issues, m.id).toEqual([]);
    }
  });

  it('Module 1: Studio tour', () => {
    const l = new Learner(mod('c1'));
    l.cmd('select', 'BrowseGallery1');
    expect(l.check('tree').pass).toBe(true);
    l.answerAll('items');
    expect(l.check('items').pass).toBe(true);
    l.cmd('preview');
    expect(l.check('preview').msg).toMatch(/tap a finding/);
    // tapping a row in the generated gallery opens DetailScreen1
    const t = new Try(l.a);
    expect(t.tap('BrowseGallery1')).toBeNull();
    expect(t.rt.screen).toBe('DetailScreen1');
    l.cmd('previewNav', 'DetailScreen1');
    l.cmd('previewExit', 'DetailScreen1');
    expect(l.check('preview').pass).toBe(true);
    l.set('LblAppName1', 'Text', '"Gemba findings"');
    expect(l.check('header').pass).toBe(true);
    l.save('GembaFindings');
    expect(l.check('save').msg).toMatch(/Name the app Gemba findings/);
    l.a = { ...l.a, name: 'Gemba findings' };
    l.save();
    expect(l.check('save').pass).toBe(true);
    l.answerAll('licences');
    l.answerAll('plan');
    expect(l.check('licences').pass && l.check('plan').pass).toBe(true);
  });

  it('Module 2: list columns, connect, refresh', () => {
    const l = new Learner(mod('c2'));
    l.dropCol('AssignedTo');
    expect(l.check('person').pass).toBe(true);
    l.addCol('Owner', 'text');
    expect(l.check('owner').pass).toBe(true);
    l.addCol('Due Date', 'date');
    expect(l.check('due').msg).toMatch(/Due_x0020_Date/);
    l.dropCol('Due_x0020_Date');
    l.addCol('DueDate', 'date');
    expect(l.check('due').pass).toBe(true);
    l.addCol('Status', 'choice');
    expect(l.check('status').msg).toMatch(/\(Choice\)/);
    l.dropCol('Status');
    l.addCol('Status', 'text');
    expect(l.check('status').pass).toBe(true);
    l.connect();
    expect(l.check('connect').pass).toBe(true);
    l.addCol('Line', 'text');
    expect(l.check('refresh').msg).toMatch(/Refresh/);
    l.connect();
    expect(l.check('refresh').pass).toBe(true);
    l.answerAll('delegation');
    expect(l.check('delegation').pass).toBe(true);
  });

  it('Module 3: screens, gallery, form and buttons', () => {
    const l = new Learner(mod('c3'));
    l.buildScreens();
    for (const id of ['screens', 'gallery', 'subtitle', 'bar', 'navigate', 'form', 'new', 'save']) expect([id, l.check(id)]).toEqual([id, { pass: true }]);
    expect(appIssues(l.a).filter((i) => i.kind === 'error')).toEqual([]);
  });

  it('Module 3: helpful messages for common mistakes', () => {
    const l = new Learner(mod('c3'));
    l.rename('Screen1', 'scrBrowse');
    l.newScreen('scrDetail');
    l.newScreen('scrEdit');
    const g = l.insert('scrBrowse', 'gallery');
    expect(l.check('gallery').msg).toMatch(/Rename Gallery1 to galFindings/);
    l.rename(g, 'galFindings');
    l.set('galFindings', 'Items', 'GembaFinding');
    expect(l.check('gallery').msg).toMatch(/isn't recognized/);
    l.set('galFindings', 'Items', LIST);
    expect(l.check('gallery').pass).toBe(true);
    const sub = findCtrl(l.a, 'galFindings')!.ctrl.children!.find((k) => /^Subtitle/.test(k.name))!.name;
    l.set(sub, 'Text', 'ThisItem.Area & ", due " & ThisItem.DueDate');
    expect(l.check('subtitle').msg).toMatch(/d mmm/);
  });

  it('Module 4: Power Fx', () => {
    const l = new Learner(mod('c4'));
    l.insert('scrBrowse', 'label', 'lblHello', { Text: '"Hello, " & User().FullName' });
    expect(l.check('welcome').pass).toBe(true);
    // a non-delegable filter is caught
    l.set('galFindings', 'Items', 'Filter(GembaFindings, Status = drpStatus.Selected.Value, txtSearch.Value in Area)');
    expect(l.check('filter').msg).toMatch(/delegation warning/);
    l.set('galFindings', 'Items', 'Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value))');
    expect(l.check('filter').msg).toMatch(/SortByColumns/);
    l.set('galFindings', 'Items', 'SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)');
    expect(l.check('filter').pass).toBe(true);
    // the newest open findings (past the first 500) are in the gallery
    const t = new Try(l.a);
    expect(t.items('galFindings').some((r) => r.id === Number(CABLE.ID))).toBe(true);
    l.insert('scrBrowse', 'label', 'lblCount', { Text: 'CountRows(GembaFindings) & " open"' });
    expect(l.check('count').msg).toMatch(/can’t be delegated/);
    l.set('lblCount', 'Text', 'CountRows(galFindings.AllItems) & " open"');
    expect(l.check('count').pass).toBe(true);
    l.insert('scrDetail', 'button', 'btnClose', { Text: '"Close finding"', OnSelect: 'Patch(GembaFindings, galFindings.Selected, { Status: "Closed" }); Back()' });
    expect(l.check('close').pass).toBe(true);
    l.insert('scrBrowse', 'icon', 'icoHelp', { Icon: 'Icon.Information', OnSelect: 'UpdateContext({ showHelp: true })', AccessibleLabel: '"Help"' });
    expect(l.check('help').msg).toMatch(/Visible/);
    l.insert('scrBrowse', 'label', 'lblHelp', { Text: '"Tap a finding to open it"', Visible: 'showHelp', OnSelect: 'UpdateContext({ showHelp: false })' });
    expect(l.check('help').pass).toBe(true);
    l.set('btnSave', 'OnSelect', 'If(IsBlank(txtTitle.Value), Notify("Enter a title", NotificationType.Error), SubmitForm(frmFinding))');
    expect(l.check('validate').pass).toBe(true);
    l.set('btnSave', 'DisplayMode', 'If(frmFinding.Valid, DisplayMode.Edit, DisplayMode.Disabled)');
    expect(l.check('disable').pass).toBe(true);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
    expect(appIssues(l.a)).toEqual([]);
  });

  it('Module 5: test, checker, publish, share', () => {
    const l = new Learner(mod('c5'));
    l.cmd('preview');
    const t = new Try(l.a);
    t.tap('btnNew');
    t.type('txtTitle', 'Oil on the floor at L03');
    expect(t.tap('btnSave')).toBeNull();
    l.a = { ...l.a, list: t.app.list };
    expect(l.check('test').pass).toBe(true);
    expect(l.check('checker').msg).toMatch(/App checker/);
    l.cmd('checker');
    expect(l.check('checker').msg).toMatch(/delegation warning in lblCount/);
    l.set('lblCount', 'Text', 'CountRows(galFindings.AllItems) & " open"');
    expect(l.check('checker').msg).toMatch(/AccessibleLabel/);
    l.set('icoBack', 'AccessibleLabel', '"Back"');
    expect(l.check('checker').pass).toBe(true);
    expect(l.check('publish').msg).toMatch(/Save your changes/);
    l.save();
    expect(l.check('publish').msg).toMatch(/not live/);
    l.publish();
    expect(l.check('publish').pass).toBe(true);
    l.share([{ who: GROUP, role: 'User' }]);
    expect(l.check('share').msg).toMatch(/co-owner/);
    l.share([{ who: COOWNER, role: 'Co-owner' }]);
    expect(l.check('share').pass).toBe(true);
    l.grant(GROUP, 'Read');
    expect(l.check('list').msg).toMatch(/Give them Edit/);
    l.grant(GROUP, 'Edit');
    expect(l.check('list').pass).toBe(true);
    l.a = { ...l.a, teams: 'Production › Gemba walks' };
    expect(l.check('teams').pass).toBe(true);
  });

  it('Module 6: good practice', () => {
    const l = new Learner(mod('c6'));
    const names: [string, string][] = [
      ['Screen1', 'scrBrowse'],
      ['Screen2', 'scrDetail'],
      ['Screen3', 'scrEdit'],
      ['Gallery1_3', 'galFindings'],
      ['Form1', 'frmFinding'],
      ['Form2', 'frmDetail'],
      ['Button1', 'btnNew'],
      ['Button2', 'btnSave'],
      ['Button3', 'btnCancel'],
      ['Button4', 'btnEdit'],
      ['Button5', 'btnClose'],
      ['TextInput1', 'txtSearch'],
      ['Dropdown1', 'drpStatus'],
      ['Label1', 'lblHeader'],
    ];
    for (const [a, b] of names) l.rename(a, b);
    expect(l.check('names').msg).toMatch(/Label7/);
    l.rename('Label7', 'lblCount');
    expect(l.check('names').pass).toBe(true);
    // renaming kept the formulas working
    expect(findCtrl(l.a, 'btnNew')!.ctrl.props.OnSelect).toBe('NewForm(frmFinding); Navigate(scrEdit)');
    expect(l.check('load').msg).toMatch(/OnStart/);
    l.a = { ...l.a, onStart: '' };
    expect(l.check('load').msg).toMatch(/collection/);
    l.set('galFindings', 'Items', findCtrl(l.a, 'galFindings')!.ctrl.props.Items.replace('colAll', 'GembaFindings'));
    expect(l.check('load').pass).toBe(true);
    l.a = { ...l.a, description: 'Log Gemba walk findings and track them until closed. Owner: Production. Data: GembaFindings.' };
    expect(l.check('describe').pass).toBe(true);
    l.share([
      { who: GROUP, role: 'User' },
      { who: COOWNER, role: 'Co-owner' },
    ]);
    expect(l.check('share').msg).toMatch(/Nimali Silva/);
    l.a = { ...l.a, shares: l.a.shares.filter((s) => s.who === GROUP || s.role === 'Co-owner') };
    expect(l.check('share').pass).toBe(true);
    l.save();
    l.publish();
    expect(l.check('publish').pass).toBe(true);
    expect(appIssues(l.a)).toEqual([]);
  });

  it('Module 7: final project from scratch', () => {
    const l = new Learner(mod('c7'));
    l.dropCol('AssignedTo');
    l.addCol('Owner', 'text');
    l.addCol('DueDate', 'date');
    l.addCol('Status', 'text');
    expect(l.check('list').pass).toBe(true);
    l.connect();
    expect(l.check('connect').pass).toBe(true);
    l.buildScreens();
    expect(l.check('screens').pass).toBe(true);
    expect(l.check('flow').pass).toBe(true);
    l.insert('scrBrowse', 'textInput', 'txtSearch');
    l.insert('scrBrowse', 'dropdown', 'drpStatus', { Items: '["Open", "In progress", "Closed"]' });
    l.set('galFindings', 'Items', 'SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)');
    expect(l.check('filter').pass).toBe(true);
    l.cmd('checker');
    expect(l.check('quality').pass).toBe(true);
    l.a = { ...l.a, description: 'Log Gemba walk findings and track them until closed. Owner: Production.' };
    l.save();
    l.publish();
    l.share([
      { who: GROUP, role: 'User' },
      { who: COOWNER, role: 'Co-owner' },
    ]);
    l.grant(GROUP, 'Edit');
    expect(l.check('ship').pass).toBe(true);
  });
});

describe('Power Fx engine', () => {
  const app = mod('c4').build();
  const fx = () => new Fx(app, newRuntime(app));
  const ev = (src: string) => fx().evalIn(src, { screen: 'scrBrowse' });

  it('evaluates text, numbers, dates and logic', () => {
    expect(ev('"a" & 1 + 2')).toBe('a3');
    expect(ev('Text(Date(2026, 12, 10), "d mmm")')).toBe('10 Dec');
    expect(ev('If(3 > 2, "yes", "no")')).toBe('yes');
    expect(ev('Switch(2, 1, "one", 2, "two")')).toBe('two');
    expect(ev('Round(2.456, 1)')).toBe(2.5);
    expect(ev('Len(Trim("  hi  "))')).toBe(2);
    expect(ev('DateDiff(Date(2026, 12, 1), Date(2026, 12, 18))')).toBe(17);
  });

  it('delegates simple filters and warns about the rest', () => {
    const f = fx();
    const all = f.evalIn('Filter(GembaFindings, Status = "Open")', { screen: 'scrBrowse', where: 'x.Items' });
    expect(f.warns.get('x.Items')).toBeUndefined();
    expect((all as { rows: unknown[] }).rows.length).toBe(listItems(app.list).filter((x) => x.Status === 'Open').length);
    const g = fx();
    g.evalIn('CountRows(GembaFindings)', { screen: 'scrBrowse', where: 'y.Text' });
    expect(g.warns.get('y.Text')?.[0].msg).toMatch(/first 500 items/);
  });

  it('checks names and functions', () => {
    const w = { owner: 'lblX', prop: 'Text' };
    expect(checkFormula(app, 'galFinding.Selected', w)).toMatch(/isn't recognized/);
    expect(checkFormula(app, 'Navigate(scrEdit)', w)).toMatch(/Behavior function/);
    expect(checkFormula(app, 'Foo(1)', w)).toMatch(/unknown/i);
    expect(checkFormula(app, 'galFindings.Selected.Title', w)).toBeNull();
  });

  it('renames references outside text', () => {
    expect(renameRefs('Navigate(Screen1); "Screen1"; x.Screen1', 'Screen1', 'scrBrowse')).toBe('Navigate(scrBrowse); "Screen1"; x.Screen1');
  });

  it('writes to the list with Patch and SubmitForm', () => {
    const [l2, id] = addItem(app.list, { Title: 'x' });
    expect(id).toBe(2141);
    expect(listItems(l2).length).toBe(2141);
  });
});
