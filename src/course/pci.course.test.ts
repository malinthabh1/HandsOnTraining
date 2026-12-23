import { describe, expect, it } from 'vitest';
import { makePcCtx, type PcEvent } from '../pc/ctx';
import { arrange } from '../pc/EdgePro';
import { bulkRename, winPath } from '../pc/ExplorerPro';
import { addClip, DOCS, newWin, NOW, type AppKey, type Clip, type PcState, type Pro, type Win, type Zone } from '../pc/model';
import { closeDesk, newDesk } from '../pc/ProDesk';
import { parseSearch, period, searchHits, sum } from '../pc/search';
import { freeGb } from '../pc/SettingsPro';
import { ARTICLE, NEEDLES_DE, OUTPUT, TARGETS, WEATHER } from '../pc/sites';
import { PC, PCI } from '.';
import { ADDRESS, ARCHIVE, FAKE_PDF, FULL_PLAN, GEMBA, INSTALLERS, NOV_PDFS, OUTPUT_PDF, OUTSIDER, PARCEL, PHISH, PLAN, proPc, REPORT_DOCS } from './pciData';
import type { PcModule } from './types';

const mod = (id: string) => PCI.find((m) => m.id === id)!;

class Learner {
  pc: PcState;
  log: PcEvent[] = [];
  answers: Record<string, number> = {};
  constructor(public m: PcModule) {
    this.pc = m.build();
  }
  cmd(name: string, detail?: string) {
    this.log.push({ type: 'cmd', name, detail });
  }
  key(combo: string) {
    this.log.push({ type: 'key', combo, virtual: true });
  }
  check(id: string) {
    return this.m.tasks.find((x) => x.id === id)!.check(makePcCtx(this.pc, this.log, this.answers));
  }
  pass(id: string) {
    const r = this.check(id);
    expect(r.pass, `${this.m.id}:${id} ${r.msg ?? ''}`).toBe(true);
  }
  msg(id: string, re: RegExp) {
    const r = this.check(id);
    expect(r.pass, `${this.m.id}:${id}`).toBe(false);
    expect(r.msg).toMatch(re);
  }
  quiz(id: string) {
    this.m.tasks.find((x) => x.id === id)!.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
    this.pass(id);
  }
  pro(p: Partial<Pro>) {
    this.pc = { ...this.pc, pro: { ...this.pc.pro!, ...p } };
  }
  open(app: AppKey, extra: Partial<Win> = {}) {
    this.pc = newWin(this.pc, app, extra);
  }
  win(app: AppKey, p: Partial<Win>) {
    this.pc = { ...this.pc, wins: this.pc.wins.map((w) => (w.app === app ? { ...w, ...p } : w)) };
  }
  edge(fn: (e: NonNullable<Win['edge']>) => NonNullable<Win['edge']>) {
    this.pc = { ...this.pc, wins: this.pc.wins.map((w) => (w.edge && !w.edge.personal ? { ...w, edge: fn(w.edge) } : w)) };
  }
  snap(z: Partial<Record<AppKey, Zone>>) {
    for (const [a, s] of Object.entries(z)) this.win(a as AppKey, { snap: s });
  }
  search(q: string, path = DOCS) {
    this.pc = { ...this.pc, wins: this.pc.wins.filter((w) => w.app !== 'explorer') };
    this.open('explorer', { ex: { tabs: [{ path, back: [], fwd: [] }], tab: 0, sel: [], search: q } });
  }
  fs(fn: (fs: PcState['fs']) => void) {
    const fs = { ...this.pc.fs };
    fn(fs);
    this.pc = { ...this.pc, fs };
  }
  rename() {
    const list = Object.keys(this.pc.fs).filter((p) => p.startsWith(GEMBA + '/'));
    this.pc = { ...this.pc, fs: bulkRename(this.pc.fs, list, 'Gemba photo').fs };
  }
  online() {
    this.fs((fs) => Object.keys(fs).filter((p) => p.startsWith(ARCHIVE)).forEach((p) => (fs[p] = { ...fs[p], cloud: 'online' })));
  }
  pin(n: number) {
    this.pc = { ...this.pc, clipHistory: this.pc.clipHistory.map((c, i) => (i < n ? { ...c, pinned: true } : c)) };
  }
  send(chat: string, text: string) {
    this.pc = { ...this.pc, teams: { chats: { ...this.pc.teams.chats, [chat]: [...(this.pc.teams.chats[chat] ?? []), { from: 'me', text, at: NOW }] } } };
  }
}

describe('Computer Skills Intermediate course', () => {
  it('has six modules, di1 to di6, with a quiz in each lesson module', () => {
    expect(PCI.map((m) => m.id)).toEqual(['di1', 'di2', 'di3', 'di4', 'di5', 'di6']);
    for (const m of PCI) expect(new Set(m.tasks.map((t) => t.id)).size).toBe(m.tasks.length);
    for (const m of PCI.slice(0, 5)) expect(m.tasks.some((t) => t.quiz)).toBe(true);
  });

  it('fails every task on a fresh computer, with a message', () => {
    for (const m of PCI)
      for (const t of m.tasks) {
        const r = t.check(makePcCtx(m.build(), [], {}));
        expect(r.pass, `${m.id}:${t.id}`).toBe(false);
        expect(r.msg, `${m.id}:${t.id}`).toBeTruthy();
      }
  });

  it('leaves Computer Basics computers as they were', () => {
    for (const m of PC) expect(m.build().pro).toBeUndefined();
  });

  it('di1: a learner works faster', () => {
    const l = new Learner(mod('di1'));
    l.key('Win+3');
    l.msg('keys', /Windows \+ R/);
    l.cmd('run', 'notepad');
    l.pass('keys');
    l.snap({ excel: 'left', outlook: 'br', teams: 'tr' });
    l.msg('snap', /not in the right places/);
    l.snap({ outlook: 'tr', teams: 'br' });
    l.pass('snap');
    l.cmd('snapGroup', '3');
    l.pass('group');
    l.pc = newDesk(l.pc);
    l.msg('desktops', /Rename/);
    l.pro({ desks: ['Desktop 1', 'reports'] });
    l.msg('desktops', /Word/);
    l.open('word');
    l.msg('desktops', /go back/);
    l.pro({ desk: 0 });
    l.pass('desktops');
    l.pin(2);
    l.msg('clip', /paste it/);
    l.cmd('clipPaste', `normal|notepad|${ADDRESS}`);
    l.msg('clip', /plain text/);
    l.cmd('clipPaste', `plain|notepad|${ADDRESS}`);
    l.pass('clip');
    l.cmd('searchCalc', '276');
    l.cmd('searchOpen', 'printer|bluetooth/printers');
    l.pass('search');
    l.pro({ notifOff: ['Weather'], focus: 30 });
    l.msg('focus', /25 minutes/);
    l.pro({ focus: 25 });
    l.pass('focus');
    l.quiz('quiz');
  });

  it('di2: a learner finds, names and shares files', () => {
    const l = new Learner(mod('di2'));
    l.search('ext:.pdf');
    l.msg('search', /datemodified/);
    l.search('ext:.pdf datemodified:last month', '');
    l.msg('search', /Search from Documents/);
    l.search('ext:.pdf datemodified:last month');
    l.pass('search');
    l.search('report');
    l.msg('filters', /NOT/);
    l.search('report NOT draft kind:document');
    l.pass('filters');
    l.pro({ pane: 'preview' });
    l.pc = { ...l.pc, exView: { ...l.pc.exView, ext: true } };
    l.msg('fake', /pdf\.exe/);
    l.fs((fs) => delete fs[FAKE_PDF]);
    l.pass('fake');
    l.pro({ groupBy: 'type' });
    const path = winPath('Downloads/Supplier price list.xlsx');
    l.send('it', path);
    l.msg('tidy', /another chat/);
    l.send('rania', path);
    l.pass('tidy');
    l.rename();
    l.pass('rename');
    l.fs((fs) => (fs['Pictures/Gemba walk.7z'] = { kind: 'file', modified: NOW, zip: Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`Gemba walk/${i}.jpg`, { kind: 'file' as const, modified: NOW }])) }));
    l.msg('zip', /7z/);
    l.fs((fs) => (fs['Pictures/Gemba walk.zip'] = fs['Pictures/Gemba walk.7z']));
    l.pass('zip');
    l.online();
    l.pass('cloud');
    l.fs((fs) => (fs[PLAN] = { ...fs[PLAN], body: FULL_PLAN }));
    l.msg('version', /Manage access/);
    l.fs((fs) => (fs[PLAN] = { ...fs[PLAN], access: fs[PLAN].access!.filter((a) => a.who !== OUTSIDER) }));
    l.pass('version');
    l.quiz('quiz');
  });

  it('di3: a learner organises Edge', () => {
    const l = new Learner(mod('di3'));
    l.cmd('profile', 'personal');
    l.msg('profile', /Weather/);
    l.open('edge', { edge: { tabs: [{ url: WEATHER, back: [], fwd: [] }], tab: 0, personal: true } });
    l.cmd('visit', `personal:${WEATHER}`);
    l.msg('profile', /close/);
    l.pc = { ...l.pc, wins: l.pc.wins.filter((w) => !w.edge?.personal) };
    l.pass('profile');
    l.edge((e) => ({ ...e, vertical: true, tabs: e.tabs.map((t, i) => (i === 0 ? { ...t, pinned: true } : t)) }));
    l.pass('tabs');
    l.edge((e) => ({ ...e, groups: [{ id: 1, name: '', color: '#000' }], tabs: e.tabs.map((t) => (t.url === OUTPUT ? { ...t, group: 1 } : t)) }));
    l.msg('group', /second tab/);
    l.edge((e) => ({ ...e, tabs: e.tabs.map((t) => (t.url === TARGETS ? { ...t, group: 1 } : t)) }));
    l.msg('group', /Name the group/);
    l.edge((e) => ({ ...e, groups: [{ id: 1, name: 'x', color: '#000' }] }));
    l.msg('group', /Name the group Month end/);
    l.edge((e) => ({ ...e, groups: [{ id: 1, name: 'Month end', color: '#000' }] }));
    l.pass('group');
    l.cmd('tabSearch', OUTPUT);
    l.edge((e) => ({ ...e, tabs: e.tabs.map((t) => (t.url === OUTPUT ? { ...t, split: ARTICLE } : t)) }));
    l.msg('split', /other pages/);
    l.edge((e) => ({ ...e, tabs: e.tabs.map((t) => (t.url === OUTPUT ? { ...t, split: TARGETS } : t)) }));
    l.pass('split');
    const marks = [{ line: 2, hl: true, note: 'Confirm this figure' }];
    l.edge((e) => ({ ...e, tabs: e.tabs.map((t, i) => (i === 5 ? { ...t, marks } : t)) }));
    l.msg('pdf', /Ctrl \+ S/);
    l.fs((fs) => (fs[OUTPUT_PDF] = { ...fs[OUTPUT_PDF], marks }));
    l.pass('pdf');
    l.cmd('reader', ARTICLE);
    l.cmd('readAloud', ARTICLE);
    l.pass('reader');
    l.cmd('translate', NEEDLES_DE);
    l.pass('translate');
    l.cmd('webCapture', `full|${NEEDLES_DE}`);
    l.msg('share', /another page/);
    l.cmd('webCapture', `full|${ARTICLE}`);
    l.cmd('qr', ARTICLE);
    l.pass('share');
    l.quiz('quiz');
  });

  it('di3: the line to highlight is the one about Line 2', () => {
    expect(mod('di3').build().fs[OUTPUT_PDF].body!.split('\n')[2]).toMatch(/^Line 2/);
  });

  it('di4: a learner keeps the PC healthy', () => {
    const l = new Learner(mod('di4'));
    l.cmd('taskSort', 'cpu');
    l.msg('taskmgr', /End task/);
    l.pc = { ...l.pc, wins: l.pc.wins.filter((w) => !w.frozen) };
    l.pass('taskmgr');
    l.pro({ startup: { ...l.pc.pro!.startup, 'Music Player': false, 'Game Launcher': false } });
    l.pass('startup');
    const before = freeGb(l.pc);
    l.pro({ sense: true, temp: 0 });
    expect(freeGb(l.pc) - before).toBeGreaterThan(6);
    l.pass('storage');
    l.pc = { ...l.pc, exView: { ...l.pc.exView, sort: 'size' } };
    l.fs((fs) => INSTALLERS.forEach((p) => delete fs[p]));
    l.pass('downloads');
    l.pro({ repaired: ['Outlook'] });
    l.cmd('setting', 'printerRemove');
    l.msg('fix', /add the printer again/);
    l.cmd('setting', 'printerAdd');
    l.pass('fix');
    l.pro({ activeHours: [8, 18] });
    l.msg('updates', /12:30/);
    l.pro({ restartAt: '12:30' });
    l.pass('updates');
    l.pro({ project: 'extend', textSize: 120 });
    l.pass('display');
    l.cmd('magnifier', '150');
    l.pro({ zoom: 150 });
    l.msg('access', /close Magnifier/);
    l.pro({ zoom: 100 });
    l.cmd('captions', 'on');
    l.pass('access');
    l.quiz('quiz');
  });

  it('di5: a learner protects the account and the PC', () => {
    const l = new Learner(mod('di5'));
    l.pro({ hello: true, dynamicLock: true, screenOff: 0 });
    l.msg('hello', /5 minutes/);
    l.pro({ screenOff: 5 });
    l.pass('hello');
    l.pro({ firewall: true });
    l.msg('ticks', /SmartScreen/);
    l.pro({ smartscreen: true });
    l.pass('ticks');
    l.cmd('scan', PARCEL);
    l.msg('scan', /Start actions/);
    l.fs((fs) => delete fs[PARCEL]);
    l.cmd('threatRemoved', 'Parcel label.pdf.exe');
    l.pass('scan');
    l.pc = { ...l.pc, mfa: { state: 'denied', reported: true } };
    l.pass('mfa');
    l.pro({ mail: l.pc.pro!.mail.map((m) => (m.id === 'qr' ? { ...m, state: 'deleted' as const } : m)) });
    l.msg('mail', /don’t only delete/);
    l.pro({ mail: l.pc.pro!.mail.map((m) => (PHISH.includes(m.id) ? { ...m, state: 'reported' as const } : m)) });
    l.pass('mail');
    l.pro({ caller: 'blocked' });
    l.msg('caller', /real IT/);
    l.send('it', 'Someone pretending to be IT asked me for a code.');
    l.pass('caller');
    l.quiz('quiz');
  });

  it('di5: falling for a trick is caught', () => {
    const l = new Learner(mod('di5'));
    l.cmd('mfa', 'approve');
    l.msg('mfa', /wasn’t you/);
    l.cmd('mailLink', 'share');
    l.pro({ mail: l.pc.pro!.mail.map((m) => (PHISH.includes(m.id) ? { ...m, state: 'reported' as const } : m)) });
    l.msg('mail', /opened a link/);
    l.pro({ mail: l.pc.pro!.mail.map((m) => ({ ...m, state: 'reported' as const })) });
    l.msg('mail', /was real/);
    l.cmd('callerReply', '123456');
    l.msg('caller', /answered the stranger/);
  });

  it('di6: a learner finishes the final project', () => {
    const l = new Learner(mod('di6'));
    l.snap({ excel: 'left', teams: 'tr', edge: 'br' });
    l.msg('desks', /new desktop/);
    l.pc = newDesk(l.pc);
    l.pass('desks');
    l.pin(2);
    l.msg('clip', /2 of 3/);
    l.pin(3);
    l.pass('clip');
    l.search('datemodified:last month ext:pdf');
    l.pass('pdfs');
    l.rename();
    l.msg('files', /Free up space/);
    l.online();
    l.pass('files');
    l.edge((e) => ({ ...e, groups: [{ id: 1, name: 'Month end', color: '#000' }], tabs: e.tabs.map((t) => (t.url === OUTPUT ? { ...t, group: 1, split: TARGETS } : t.url === TARGETS ? { ...t, group: 1 } : t)) }));
    l.pass('edge');
    l.cmd('snip', 'window|Task Manager');
    l.cmd('snip', 'window|Settings: System › Storage');
    l.msg('health', /Windows Update/);
    l.cmd('snip', 'window|Settings: Windows Update');
    l.pass('health');
  });
});

describe('the Intermediate computer', () => {
  const fs = proPc().fs;
  const names = (q: string, folder = DOCS) => searchHits(fs, folder, q).map((p) => p.slice(p.lastIndexOf('/') + 1));

  it('understands search filters', () => {
    expect(searchHits(fs, DOCS, 'ext:.pdf datemodified:last month').sort()).toEqual([...NOV_PDFS].sort());
    expect(searchHits(fs, DOCS, 'report NOT draft kind:document').sort()).toEqual([...REPORT_DOCS].sort());
    expect(names('size:>1GB')).toEqual(['Training videos 2024.mp4', 'Line photos 2024.zip']);
    expect(names('"line output" kind:document')).toHaveLength(2);
    expect(names('audit OR safety')).toHaveLength(2);
    expect(names('*.pdf')).toEqual(names('ext:.pdf'));
    expect(names('ext:pdf invoice')).toHaveLength(2);
    expect(names('desktop.ini', 'Downloads')).toEqual([]);
    expect(searchHits(fs, 'Downloads', 'desktop.ini', true)).toHaveLength(1);
    expect(parseSearch('')('x', { kind: 'file', modified: NOW })).toBe(true);
  });

  it('knows its weeks and months', () => {
    expect(period('this week')![0].getDay()).toBe(1);
    expect(period('last month')![0].getMonth()).toBe(10);
    expect(period('someday')).toBeNull();
  });

  it('does sums in Windows Search, and leaves words alone', () => {
    expect(sum('23*12')).toBe(276);
    expect(sum('(1+2) x 4 =')).toBe(12);
    expect(sum('50%*80')).toBe(40);
    expect(sum('0.1+0.2')).toBe(0.3);
    for (const s of ['printer', '2026', '', '5/0', '3+', '1-2-']) expect(sum(s), s).toBeNull();
  });

  it('numbers files renamed together, and keeps their extensions', () => {
    const r = bulkRename({ 'A/x.jpg': fs[PLAN], 'A/y.png': fs[PLAN], 'A/N (1).jpg': fs[PLAN] }, ['A/x.jpg', 'A/y.png'], 'N');
    expect(r.to).toEqual(['A/N (2).jpg', 'A/N (3).png']);
    expect(Object.keys(r.fs)).toHaveLength(3);
  });

  it('writes a file’s Windows path', () => {
    expect(winPath(PLAN)).toBe('"C:\\Users\\sam.silva\\OneDrive - Factory\\Documents\\December plan.xlsx"');
  });

  it('moves the windows of a closed desktop next door', () => {
    let p = newDesk(newDesk(proPc()));
    p = newWin(p, 'word');
    p = { ...p, pro: { ...p.pro!, desk: 1 } };
    p = newWin(p, 'excel');
    p = closeDesk(p, 1);
    expect(p.pro!.desks).toEqual(['Desktop 1', 'Desktop 3']);
    expect(p.pro!.desk).toBe(0);
    expect(p.wins.map((w) => w.desk)).toEqual([1, 0]);
    expect(closeDesk(proPc(), 0).pro!.desks).toHaveLength(1);
  });

  it('keeps pinned clipboard items when new ones push the rest out', () => {
    let h: Clip[] = [{ kind: 'text', text: 'keep', pinned: true }];
    for (let i = 0; i < 15; i++) h = addClip(h, { kind: 'text', text: String(i) });
    expect(h).toHaveLength(11);
    expect(h.some((c) => c.pinned)).toBe(true);
  });

  it('keeps pinned tabs first and groups together', () => {
    const t = (url: string, x = {}) => ({ url, back: [], fwd: [], ...x });
    const r = arrange([t('a', { group: 1 }), t('b'), t('c', { group: 1 }), t('d', { pinned: true })], 1);
    expect(r.tabs.map((x) => x.url)).toEqual(['d', 'a', 'c', 'b']);
    expect(r.tab).toBe(3);
  });
});
