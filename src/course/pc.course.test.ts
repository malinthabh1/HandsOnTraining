import { describe, expect, it } from 'vitest';
import { makePcCtx, type PcEvent } from '../pc/ctx';
import { copyTree, DOCS, moveTree, newWin, NOW, USB, type AppKey, type PcState } from '../pc/model';
import { FAKE_SIGNIN, hostOf, MAKER, MAKER_MANUAL, SAFETY_PDF, SCAM, WEATHER } from '../pc/sites';
import { PC } from '.';
import { BROKEN, CHECKLIST, DOC1, DRAFT, FINANCE, INVOICES, LOG, NOV, REPORTS, TRAINING, USB_FILE, ZIP } from './pcData';
import type { PcModule } from './types';

const mod = (id: string) => PC.find((m) => m.id === id)!;

/** A learner at the level of the computer's state (what the desktop's commands do). */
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
    const t = this.m.tasks.find((x) => x.id === id)!;
    return t.check(makePcCtx(this.pc, this.log, this.answers));
  }
  answerAll(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    t.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
  signin() {
    this.pc = { ...this.pc, session: 'desktop' };
    this.cmd('signin');
  }
  lock() {
    this.key('Win+L');
    this.cmd('power', 'lock');
    this.pc = { ...this.pc, session: 'lock' };
  }
  restart() {
    this.cmd('power', 'restart');
    this.pc = { ...this.pc, wins: [], session: 'lock', boots: this.pc.boots + 1, settings: { ...this.pc.settings, updates: 'done' } };
  }
  open(app: AppKey, extra = {}) {
    this.pc = newWin(this.pc, app, extra);
    this.cmd('openApp', app);
    return this.pc.wins[this.pc.wins.length - 1].id;
  }
  win(app: AppKey) {
    return this.pc.wins.find((w) => w.app === app)!;
  }
  patchWin(id: number, p: object) {
    this.pc = { ...this.pc, wins: this.pc.wins.map((w) => (w.id === id ? { ...w, ...p } : w)) };
  }
  move(from: string, to: string) {
    this.pc = { ...this.pc, fs: moveTree(this.pc.fs, from, to) };
  }
  set(p: Partial<PcState>) {
    this.pc = { ...this.pc, ...p };
  }
  settings(p: Partial<PcState['settings']>) {
    this.pc = { ...this.pc, settings: { ...this.pc.settings, ...p } };
  }
  snap() {
    this.patchWin(this.win('edge').id, { snap: 'left' });
    this.patchWin(this.win('explorer').id, { snap: 'right' });
  }
  closeEdgeTab(url: string) {
    const w = this.win('edge');
    this.patchWin(w.id, { edge: { ...w.edge!, tabs: w.edge!.tabs.filter((t) => t.url !== url), tab: 0 } });
    this.cmd('closeTab', url);
  }
  send(chat: string, text: string, image?: string[]) {
    const msgs = this.pc.teams.chats[chat] ?? [];
    this.pc = { ...this.pc, teams: { chats: { ...this.pc.teams.chats, [chat]: [...msgs, { from: 'me', text, ...(image ? { image } : {}), at: NOW }] } } };
    this.cmd('teamsSend', `${chat}|${image ? 'image' : 'text'}|${text}`);
  }
  file(path: string) {
    this.pc = { ...this.pc, fs: { ...this.pc.fs, [path]: { kind: 'file', modified: NOW, size: 100 } } };
  }
  folder(path: string) {
    this.pc = { ...this.pc, fs: { ...this.pc.fs, [path]: { kind: 'folder', modified: NOW } } };
  }
}

describe('Computer Basics course', () => {
  it('has six modules, d1 to d6', () => {
    expect(PC.map((m) => m.id)).toEqual(['d1', 'd2', 'd3', 'd4', 'd5', 'd6']);
    for (const m of PC) expect(new Set(m.tasks.map((t) => t.id)).size).toBe(m.tasks.length);
  });

  it('fails every task on a fresh computer, with a message', () => {
    for (const m of PC) {
      for (const t of m.tasks) {
        const r = t.check(makePcCtx(m.build(), [], {}));
        expect(r.pass, `${m.id}:${t.id}`).toBe(false);
        expect(r.msg, `${m.id}:${t.id}`).toBeTruthy();
      }
    }
  });

  it('module 1: a learner signs in, locks, drags, right-clicks and restarts', () => {
    const l = new Learner(mod('d1'));
    expect(l.pc.session).toBe('lock');
    l.signin();
    expect(l.check('signin').pass).toBe(true);
    expect(l.check('lock').msg).toMatch(/lock the computer/i);
    l.lock();
    expect(l.check('lock').pass).toBe(false);
    l.signin();
    expect(l.check('lock').pass).toBe(true);
    l.answerAll('parts');
    expect(l.check('parts').pass).toBe(true);
    l.move(`Desktop/${NOV}`, `${REPORTS}/${NOV}`);
    expect(l.check('drag').pass).toBe(true);
    l.cmd('deskOpen', 'Recycle Bin');
    expect(l.check('bin').pass).toBe(false);
    l.cmd('closeWindow', 'explorer');
    expect(l.check('bin').pass).toBe(true);
    l.open('settings', { settings: { page: 'system/display' } });
    expect(l.check('rightclick').pass).toBe(true);
    l.restart();
    expect(l.check('restart').pass).toBe(false);
    l.signin();
    expect(l.check('restart').pass).toBe(true);
    l.answerAll('keys');
    expect(l.check('keys').pass).toBe(true);
  });

  it('module 2: a learner searches, pins, snaps, switches and changes settings', () => {
    const l = new Learner(mod('d2'));
    l.cmd('searchOpen', 'edge|edge');
    l.open('edge');
    expect(l.check('search').pass).toBe(true);
    l.set({ taskbar: [...l.pc.taskbar, 'notepad'] });
    expect(l.check('pin').pass).toBe(true);
    l.cmd('maximise', 'edge');
    l.cmd('minimise', 'edge');
    expect(l.check('minmax').pass).toBe(false);
    l.cmd('taskbarRestore', 'edge');
    expect(l.check('minmax').pass).toBe(true);
    l.open('explorer');
    expect(l.check('snap').pass).toBe(false);
    l.patchWin(l.win('edge').id, { snap: 'left' });
    l.patchWin(l.win('explorer').id, { snap: 'left' });
    expect(l.check('snap').msg).toMatch(/same half/);
    l.snap();
    expect(l.check('snap').pass).toBe(true);
    l.cmd('switch', 'alttab|edge');
    l.cmd('showDesktop', 'show');
    expect(l.check('switch').pass).toBe(true);
    l.settings({ bluetooth: false, nightLight: true });
    expect(l.check('quick').pass).toBe(true);
    l.settings({ scale: 125 });
    expect(l.check('settings').pass).toBe(false);
    l.settings({ mic: 'Headset microphone (USB Headset)' });
    expect(l.check('settings').pass).toBe(true);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
  });

  it('module 3: a learner organises files', () => {
    const l = new Learner(mod('d3'));
    l.folder(`${DOCS}/New folder`);
    expect(l.check('folder').msg).toMatch(/Rename/);
    l.move(`${DOCS}/New folder`, TRAINING);
    expect(l.check('folder').pass).toBe(true);
    l.move(DOC1, `${DOCS}/Line 3 checklist`);
    expect(l.check('rename').msg).toMatch(/extension/);
    l.move(`${DOCS}/Line 3 checklist`, `${DOCS}/${CHECKLIST}`);
    expect(l.check('rename').pass).toBe(true);
    l.cmd('delete', 'Old draft.docx');
    const draft = l.pc.fs[DRAFT];
    l.move(DRAFT, '#gone');
    expect(l.check('bin').pass).toBe(false);
    l.set({ fs: { ...l.pc.fs, [DRAFT]: draft } });
    expect(l.check('bin').pass).toBe(true);
    for (const n of INVOICES) l.move(`Downloads/${n}`, `${FINANCE}/${n}`);
    expect(l.check('move').pass).toBe(false);
    l.cmd('select', `ctrl:${INVOICES[1]}`);
    expect(l.check('move').pass).toBe(true);
    l.set({ exView: { ...l.pc.exView, sort: 'modified' } });
    expect(l.check('view').pass).toBe(true);
    const dest = ZIP.replace('.zip', '');
    l.folder(dest);
    l.file(`${dest}/Cutting table.jpg`);
    expect(l.check('zip').pass).toBe(true);
    l.set({ fs: copyTree(l.pc.fs, `${USB}/${USB_FILE}`, `${DOCS}/${USB_FILE}`) });
    expect(l.check('usb').pass).toBe(false);
    l.set({ usb: 'ejected' });
    expect(l.check('usb').pass).toBe(true);
    l.set({ fs: { ...l.pc.fs, [LOG]: { ...l.pc.fs[LOG], cloud: 'always' } } });
    expect(l.check('cloud').pass).toBe(true);
    l.set({ exView: { ...l.pc.exView, ext: true } });
    expect(l.check('ext').pass).toBe(true);
    l.answerAll('habits');
    expect(l.check('habits').pass).toBe(true);
  });

  it('module 4: a learner browses safely', () => {
    const l = new Learner(mod('d4'));
    l.open('edge');
    l.cmd('address', 'https://intranet.factory.example');
    expect(l.check('address').pass).toBe(true);
    l.cmd('search', 'https://www.bing.com/search?q=sewing+machine+manual');
    l.cmd('result', 'ad|https://fastmanuals-download.xyz/sewing');
    expect(l.check('search').msg).toMatch(/ad/);
    l.cmd('result', `organic|${MAKER}`);
    expect(l.check('search').pass).toBe(true);
    l.cmd('newTab');
    l.cmd('closeTab', 'edge://newtab');
    expect(l.check('tabs').pass).toBe(false);
    l.cmd('reopenTab', 'edge://newtab');
    expect(l.check('tabs').pass).toBe(true);
    l.set({ edge: { ...l.pc.edge, favs: [{ url: 'https://intranet.factory.example', title: 'Factory intranet', bar: true }] } });
    expect(l.check('fav').msg).toMatch(/Ctrl \+ Shift \+ B/);
    l.set({ edge: { ...l.pc.edge, favBar: true } });
    expect(l.check('fav').pass).toBe(true);
    l.file(`Downloads/${SAFETY_PDF.name}`);
    expect(l.check('download').pass).toBe(false);
    l.cmd('showInFolder', SAFETY_PDF.name);
    expect(l.check('download').pass).toBe(true);
    l.cmd('savePdf', `${DOCS}/Safety rules.pdf|https://intranet.factory.example/safety`);
    expect(l.check('pdf').pass).toBe(true);
    l.cmd('inprivate');
    expect(l.check('inprivate').pass).toBe(false);
    l.cmd('closeWindow', 'edge');
    expect(l.check('inprivate').pass).toBe(true);
    l.set({ edge: { ...l.pc.edge, cleared: ['history', 'cookies'] } });
    expect(l.check('clear').pass).toBe(true);
    l.set({ edge: { ...l.pc.edge, cookies: { [hostOf(WEATHER)]: 'all' } } });
    expect(l.check('cookies').pass).toBe(false);
    l.set({ edge: { ...l.pc.edge, cookies: { [hostOf(WEATHER)]: 'necessary' } } });
    expect(l.check('cookies').pass).toBe(true);
    l.answerAll('safe');
    expect(l.check('safe').pass).toBe(true);
  });

  it('module 5: a learner deals with threats and reports an error', () => {
    const l = new Learner(mod('d5'));
    expect(l.win('edge').edge!.tabs.map((t) => t.url)).toContain(FAKE_SIGNIN);
    l.closeEdgeTab(FAKE_SIGNIN);
    expect(l.check('phish').pass).toBe(true);
    l.closeEdgeTab(SCAM);
    expect(l.check('scam').pass).toBe(true);
    l.set({ mfa: { state: 'denied', reported: false } });
    expect(l.check('mfa').msg).toMatch(/Report/);
    l.set({ mfa: { state: 'denied', reported: true } });
    expect(l.check('mfa').pass).toBe(true);
    l.restart();
    expect(l.check('update').pass).toBe(false);
    l.signin();
    expect(l.check('update').pass).toBe(true);
    l.settings({ protection: true });
    expect(l.check('protect').pass).toBe(true);
    l.send('it', '', ['Desktop']);
    expect(l.check('report').msg).toMatch(/doesn’t show/);
    l.send('it', 'I opened the downtime report and Excel says it can’t open it.', [`error:${BROKEN}`, `${BROKEN} - Excel`]);
    expect(l.check('report').pass).toBe(true);
    for (const q of ['passwords', 'usb', 'address']) {
      l.answerAll(q);
      expect(l.check(q).pass).toBe(true);
    }
  });

  it('module 5: clicking the scam page or signing in on the fake page is caught', () => {
    const l = new Learner(mod('d5'));
    l.cmd('fakeSignin', hostOf(FAKE_SIGNIN));
    l.closeEdgeTab(FAKE_SIGNIN);
    expect(l.check('phish').pass).toBe(false);
    l.cmd('scamClick');
    l.closeEdgeTab(SCAM);
    expect(l.check('scam').pass).toBe(false);
  });

  it('module 6: a learner finishes the final project', () => {
    const l = new Learner(mod('d6'));
    l.signin();
    l.lock();
    l.signin();
    expect(l.check('signin').pass).toBe(true);
    l.open('edge');
    l.open('explorer');
    l.snap();
    expect(l.check('snap').pass).toBe(true);
    l.folder(TRAINING);
    expect(l.check('folder').pass).toBe(true);
    l.cmd('download', `${MAKER_MANUAL.name}|${hostOf(MAKER)}`);
    l.file(`Downloads/${MAKER_MANUAL.name}`);
    expect(l.check('download').pass).toBe(true);
    l.move(`Downloads/${MAKER_MANUAL.name}`, `${TRAINING}/${MAKER_MANUAL.name}`);
    expect(l.check('file').msg).toMatch(/Rename/);
    l.move(`${TRAINING}/${MAKER_MANUAL.name}`, `${TRAINING}/SM-900 sewing machine manual.pdf`);
    expect(l.check('file').pass).toBe(true);
    l.send('line', 'The SM-900 manual is in Documents › Training.', ['Edge: Search']);
    expect(l.check('share').pass).toBe(false);
    l.send('line', '', ['File Explorer: Training']);
    expect(l.check('share').pass).toBe(true);
  });
});
