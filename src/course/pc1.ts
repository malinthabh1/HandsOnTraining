import { at, basePc, fail, lockedAndBack, NOV, ok, ran, REPORTS } from './pcData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const PARTS: QuizQuestion[] = [
  {
    q: 'Where do you find the clock, Wi-Fi and volume?',
    options: ['In the Start menu', 'At the right end of the taskbar', 'On the desktop'],
    answer: 1,
    why: 'The right end of the taskbar shows Wi-Fi, volume, battery and the clock. Click them for Quick Settings and notifications.',
  },
  {
    q: 'What does a small line under a taskbar icon mean?',
    options: ['The app is open', 'The app needs an update', 'The app is pinned'],
    answer: 0,
    why: 'A line means the app is running. A longer, coloured line marks the window you’re using now.',
  },
];

const KEYS: QuizQuestion[] = [
  {
    q: 'You leave your desk for a few minutes. What do you press?',
    options: ['Windows + D', 'Windows + L', 'Alt + F4'],
    answer: 1,
    why: 'Windows + L locks the computer at once. Your apps stay open, and only your PIN gets you back in.',
  },
  {
    q: 'Which key opens the Start menu?',
    options: ['The Windows key', 'Esc', 'Ctrl'],
    answer: 0,
    why: 'Press and release the Windows key (⊞) to open Start. Start typing straight away to search.',
  },
  {
    q: 'How should you turn the computer off at the end of the day?',
    options: ['Hold the power button down', 'Start › Power › Shut down', 'Pull out the plug'],
    answer: 1,
    why: 'Shut down from Start, so Windows can save and close everything. Holding the button down is only for a frozen computer.',
  },
];

const pc1: PcModule = {
  id: 'd1',
  num: 1,
  app: 'pc',
  course: 'pc',
  title: 'Getting started',
  tagline: 'Sign in and lock, the desktop and taskbar, mouse and keyboard, restart',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Your work computer',
      body: [
        'This course uses a practice **Windows 11** computer, right here in the browser. Nothing you do here changes your real computer, so try things freely.',
        'You sign in with a **PIN**: a short number only you know. The practice PIN is `1234`. Never share your real PIN or password with anyone, not even IT.',
      ],
      tip: 'If anything goes wrong, Reset puts the practice computer back to the start of the module.',
    },
    {
      title: 'The on-screen keyboard',
      body: [
        'Browsers can’t catch shortcuts that use the **Windows key** (⊞), and on your real computer they would act on it. So use the **on-screen keyboard** under the practice computer for them.',
        'Its ⊞, **Ctrl**, **Alt** and **Shift** keys stay held down until you press the next key. For [[Win + L]], click ⊞ and then L. Click ⊞ twice for the Windows key on its own.',
        'Ctrl and Alt shortcuts also work on your real keyboard, unless the browser keeps them for itself.',
      ],
    },
    {
      title: 'The desktop and the taskbar',
      body: [
        'The **desktop** is the screen behind your windows. Its icons are files and folders, plus the **Recycle Bin**.',
        'The **taskbar** runs along the bottom: **Start** (⊞), **Search**, **Task view**, then your apps. A line under an icon means the app is open.',
        'At the right end: Wi-Fi, volume and battery (click them for **Quick Settings**), then the clock (click it for **notifications**).',
      ],
    },
    {
      title: 'Using the mouse',
      table: {
        head: ['Do this', 'To'],
        rows: [
          ['Click', 'Select something, press a button'],
          ['Double-click', 'Open a file, folder or app on the desktop'],
          ['Right-click', 'Open a menu of things you can do with what’s under the pointer'],
          ['Drag', 'Hold the left button, move, then let go: move a file into a folder, move a window'],
        ],
      },
    },
    {
      title: 'Lock, restart, shut down',
      body: [
        '**Lock** ([[Win + L]]) when you leave your desk, even for a minute. Your apps stay open.',
        '**Restart** (Start › ⏻ › Restart) fixes many problems and finishes updates. **Shut down** at the end of the day.',
        'Only hold the power button down when the computer is completely frozen: you lose anything not saved.',
      ],
      keys: [
        ['Win', 'Open or close Start'],
        ['Win + L', 'Lock the computer'],
        ['Win + D', 'Show the desktop, and again to bring the windows back'],
        ['Win + E', 'Open File Explorer'],
        ['Alt + F4', 'Close the window you’re using'],
      ],
    },
  ],
  tasks: [
    {
      id: 'signin',
      title: 'Sign in with your PIN',
      steps: ['Click the lock screen, or press any key.', 'Type the PIN `1234`.'],
      hints: ['Click anywhere on the picture with the time.', 'The PIN signs you in as soon as it’s right.'],
      success: 'Signed in. A PIN works only on this computer, so it’s safer than typing your password.',
      check: ({ log, pc }) => (ran(log, 'signin') && pc.session === 'desktop' ? ok : fail('Sign in first: click the lock screen and type the PIN.')),
    },
    {
      id: 'lock',
      title: 'Lock the computer, then sign in again',
      steps: ['On the on-screen keyboard, click ⊞ and then **L**: that’s [[Win + L]].', 'Sign in again with your PIN.'],
      hints: ['The ⊞ key turns blue while it’s held. Then click L.', 'Or: Start › Sam Silva › Lock.'],
      success: 'Lock every time you leave your desk. It takes one second and keeps your work and your account safe.',
      check: ({ log, pc }) => lockedAndBack(log, pc),
    },
    {
      id: 'parts',
      title: 'Quick check: the taskbar',
      steps: ['Look at the taskbar, then answer the two questions.'],
      hints: ['Open an app from the taskbar and watch its icon.'],
      success: 'Start, search and your apps in the middle; Quick Settings and the clock on the right.',
      quiz: PARTS,
      check: ({ answers }) => quizCheck('parts', PARTS, answers),
    },
    {
      id: 'drag',
      title: 'Drag a file into a folder',
      steps: [`On the desktop, drag **${NOV.replace('.docx', '')}** onto the **Reports** folder and let go.`, 'Double-click **Reports** to check it’s there.'],
      hints: ['Press and hold the left mouse button on the file, move it over the folder, then let go.', 'The folder opens in File Explorer.'],
      success: 'Dragging moves a file. Double-click a folder to open it.',
      check: ({ pc }) => {
        if (!pc.fs[`${REPORTS}/${NOV}`]) return fail('Drag November output onto the Reports folder on the desktop.');
        return ok;
      },
    },
    {
      id: 'bin',
      title: 'Open the Recycle Bin',
      steps: ['Double-click the **Recycle Bin** on the desktop.', 'Close the window with × in its top-right corner.'],
      hints: ['Double-click: click twice quickly, without moving the mouse.', 'Deleted files wait in the Recycle Bin until it’s emptied.'],
      success: 'Deleted files go to the Recycle Bin first, so you can get them back.',
      check: ({ log }) => {
        const i = at(log, 'deskOpen', (d) => d === 'Recycle Bin');
        if (i < 0) return fail('Double-click the Recycle Bin on the desktop.');
        if (at(log, 'closeWindow', (d) => d === 'explorer', i) < 0) return fail('Now close the Recycle Bin window: × in its top-right corner.');
        return ok;
      },
    },
    {
      id: 'rightclick',
      title: 'Right-click the desktop',
      steps: ['Right-click an empty part of the desktop.', 'Choose **Display settings**.'],
      hints: ['Right-click: press the right mouse button once.', 'Display settings is near the bottom of the menu.'],
      success: 'Right-click shows what you can do with the thing under the pointer. Try it everywhere.',
      check: ({ pc }) => (pc.wins.some((w) => w.app === 'settings' && w.settings?.page === 'system/display') ? ok : fail('Right-click an empty part of the desktop and choose Display settings.')),
    },
    {
      id: 'restart',
      title: 'Restart the computer',
      steps: ['Open **Start** (⊞ on the taskbar).', 'Click ⏻ (Power), then **Restart**.', 'Sign in again with your PIN.'],
      hints: ['Power is at the bottom-right of Start.', 'After a restart, the lock screen comes back.'],
      success: 'Restarting fixes many problems: try it before you call IT.',
      check: ({ log, pc }) => {
        const i = at(log, 'power', (d) => d === 'restart');
        if (i < 0) return fail('Restart from Start: click ⏻, then Restart.');
        if (at(log, 'signin', undefined, i) < 0 || pc.session !== 'desktop') return fail('Restarted. Now sign in again with your PIN.');
        return ok;
      },
    },
    {
      id: 'keys',
      title: 'Quick check: keys and power',
      steps: ['Answer the three questions.'],
      hints: ['Think about leaving your desk, and the end of the day.'],
      success: 'Windows + L when you leave, Start › Power › Shut down at the end of the day.',
      quiz: KEYS,
      check: ({ answers }) => quizCheck('keys', KEYS, answers),
    },
  ],
  build: () => basePc({ session: 'lock' }),
};

export default pc1;
