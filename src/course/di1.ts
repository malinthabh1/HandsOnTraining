import { newWin } from '../pc/model';
import { ADDRESS, DOWNTIME, fail, ok, pressed, proPc, ran, threeSnapped } from './pciData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const FASTER: QuizQuestion[] = [
  {
    q: 'You close a virtual desktop that still has Word open on it. What happens to Word?',
    options: ['It closes and unsaved work is lost', 'It moves to the neighbouring desktop', 'It’s minimised on every desktop'],
    answer: 1,
    why: 'Closing a desktop never closes its apps. They move to the desktop next to it.',
  },
  {
    q: 'You restart the PC. What’s left in clipboard history?',
    options: ['Everything', 'Nothing', 'Only the items you pinned'],
    answer: 2,
    why: 'A restart clears clipboard history, except pinned items. Pin what you paste often.',
  },
  {
    q: 'Outlook is the third app on your taskbar. What’s the quickest way to open it?',
    options: ['Windows + 3', 'Alt + 3', 'Ctrl + Shift + 3'],
    answer: 0,
    why: 'Windows + a number opens the app in that place on the taskbar, so keep your top apps in a fixed order.',
  },
];

const di1: PcModule = {
  id: 'di1',
  num: 1,
  app: 'pc',
  course: 'pci',
  title: 'Work faster',
  tagline: 'Power shortcuts, Snap layouts, virtual desktops, clipboard history, search and focus',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Power shortcuts',
      body: [
        'Every mouse trip you replace with a shortcut saves seconds, many times a day. You don’t need them all: pick three and use them for a week.',
        '[[Win + 1]] to [[Win + 9]] open the first to ninth app on the taskbar. Pin your top apps in a fixed order and you can open them without the mouse.',
      ],
      keys: [
        ['Win + 1 … 9', 'Open the 1st to 9th taskbar app'],
        ['Win + R', 'Run: open an app, folder or path by name'],
        ['Win + X', 'Power menu: Task Manager, Settings, Installed apps'],
        ['Ctrl + Shift + Esc', 'Task Manager'],
        ['Win + P', 'Projector or second screen'],
        ['Win + Shift + Left / Right', 'Move the window to your other screen'],
        ['Win + .', 'Emoji, and symbols such as ° ± ×'],
      ],
      tip: 'Use the on-screen keyboard here: your real Windows key acts on your own computer.',
    },
    {
      title: 'Snap layouts and groups',
      body: [
        'Hover over a window’s maximise button, or press [[Win + Z]], and pick a zone. **Snap Assist** then offers your open windows for the zones that are left.',
        'Windows remembers the arrangement as a **group**. Hover over one of its apps on the taskbar and click **Group** to bring the whole set back.',
        'You can also drag a window to the top of the screen to see the layouts, or press [[Win + Left]] and then [[Win + Up]] for a quarter.',
      ],
      tip: 'A good set for month end: Excel on the left, Outlook and Teams stacked on the right.',
    },
    {
      title: 'Virtual desktops',
      body: ['Desktops are like separate screens you switch between: everyday messages on one, focused work on another. In Task view, right-click a desktop to rename or close it, and right-click a window to move it.'],
      keys: [
        ['Win + Tab', 'Task view: all your desktops'],
        ['Win + Ctrl + D', 'New desktop'],
        ['Win + Ctrl + Left / Right', 'Switch desktop'],
        ['Win + Ctrl + F4', 'Close this desktop: its apps move next door'],
      ],
    },
    {
      title: 'Clipboard history and search',
      body: [
        '[[Win + V]] shows your recent copies, text and pictures. Click one to paste it, or **pin** (📌) the ones you use often. **Paste as plain text** leaves the old formatting behind.',
        'The Start menu’s search does more than open apps: type a setting’s name (`printer`, `display`), a file’s name, or a sum such as `23*12`. Right-click a file it finds to open its location.',
      ],
      tip: 'The first time on your own PC, Windows + V may ask you to turn clipboard history on.',
    },
    {
      title: 'Focus and notifications',
      body: ['Interruptions cost more time than slow typing. Quiet them while you work.'],
      table: {
        head: ['Tool', 'What it does'],
        rows: [
          ['Focus session', 'A timer with notifications paused: Settings › System › Focus'],
          ['Do not disturb', 'Silences notifications until you turn it off, or at set hours'],
          ['Per-app control', 'Settings › System › Notifications: switch off apps that only distract'],
          ['Presenting', 'Duplicating your screen turns on Do not disturb by itself'],
          ['Teams', 'Set your status to Do not disturb during focus time too'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'keys',
      title: 'Open apps without the mouse',
      steps: ['Press [[Win + 3]] to go to the third app on the taskbar, Outlook.', 'Press [[Win + R]], type `notepad` and press [[Enter]].'],
      hints: ['On the on-screen keyboard: click ⊞, then 3.', 'You can type in the Run box with your real keyboard.'],
      success: 'Number keys for your pinned apps, Run for everything else.',
      check: ({ log }) => {
        if (!pressed(log, 'Win+3')) return fail('Press Windows + 3 on the on-screen keyboard: ⊞, then 3.');
        return ran(log, 'run', (d) => d === 'notepad') ? ok : fail('Now press Windows + R, type notepad and press Enter.');
      },
    },
    {
      id: 'snap',
      title: 'Arrange three windows with a Snap layout',
      steps: ['Click the **Excel** window and press [[Win + Z]], or hover over its ☐ button.', 'In the layout with three zones, click the big zone on the **left**.', 'Snap Assist offers the other windows: choose **Outlook** for the top right, then **Teams** for the bottom right.'],
      hints: ['If Excel is behind other windows, click its icon on the taskbar.', 'Picked the wrong window? Press Windows + Z on it and pick the right zone.'],
      success: 'Three windows, each where you need it, without dragging any edges.',
      check: ({ pc }) => threeSnapped(pc, { left: 'excel', tr: 'outlook', br: 'teams' }),
    },
    {
      id: 'group',
      title: 'Bring the whole group back',
      steps: ['Press [[Win + D]] to hide every window.', 'Point at **Excel** on the taskbar and click **Group**.'],
      hints: ['Do the Snap task first: Windows makes the group when you fill the zones.', 'The Group button appears just above the taskbar icon.'],
      success: 'One click and your whole workspace is back.',
      check: ({ log }) => (ran(log, 'snapGroup') ? ok : fail('Point at Excel, Outlook or Teams on the taskbar and click Group.')),
    },
    {
      id: 'desktops',
      title: 'Make a second desktop for reports',
      steps: ['Press [[Win + Ctrl + D]] to make a new desktop.', 'Open **Word** there.', 'Open Task view ([[Win + Tab]]), right-click **Desktop 2**, choose **Rename** and type `Reports`.', 'Go back to **Desktop 1**: click it, or press [[Win + Ctrl + Left]].'],
      hints: ['Word is in Start: type word and press Enter.', 'Word on the wrong desktop? In Task view, right-click its window and choose Move to Reports.'],
      success: 'Daily work on one desktop, reports on the other, and nothing in the way.',
      check: ({ pc }) => {
        const pro = pc.pro!;
        if (pro.desks.length < 2) return fail('Make a new desktop: Windows + Ctrl + D.');
        const i = pro.desks.findIndex((d) => d.trim().toLowerCase() === 'reports');
        if (i < 0) return fail('Rename the new desktop to Reports: open Task view, right-click it and choose Rename.');
        if (!pc.wins.some((w) => w.app === 'word' && w.desk === i)) return fail('Open Word on the Reports desktop, or move it there from Task view.');
        return pro.desk !== i ? ok : fail('Now go back to Desktop 1: Windows + Ctrl + Left.');
      },
    },
    {
      id: 'clip',
      title: 'Pin an address and paste it',
      steps: ['Open **Shift notes** in Documents and click at the end of its text.', 'Press [[Win + V]] and pin (📌) the **Factory Stores** address.', 'Paste it into the note with **Paste as plain text** (the **A** button).'],
      hints: ['Click in the note before you press Windows + V, so Windows knows where to paste.', 'The buttons are on the right of each item in clipboard history.'],
      success: 'Pinned items survive a restart, so your address is always two clicks away.',
      check: ({ pc, log }) => {
        if (!pc.clipHistory.some((c) => c.kind === 'text' && c.text === ADDRESS && c.pinned)) return fail('Press Windows + V and click 📌 on the Factory Stores address.');
        if (ran(log, 'clipPaste', (d) => d === `plain|notepad|${ADDRESS}`)) return ok;
        if (ran(log, 'clipPaste', (d) => d.endsWith(ADDRESS))) return fail('Pasted, but not as plain text into the note. Click in Shift notes, press Windows + V and use the A button on the address.');
        return fail('Now paste it: click in Shift notes, press Windows + V and click the A button on the address.');
      },
    },
    {
      id: 'search',
      title: 'Let search do the work',
      steps: ['Open Start and type `23*12`. The answer appears as you type.', 'Clear it, type `printer` and open **Printers & scanners**.'],
      hints: ['Press ⊞ twice on the on-screen keyboard to open Start.', 'Press Enter to open the best match.'],
      success: 'Sums and settings, straight from the Start menu.',
      check: ({ log }) => {
        if (!ran(log, 'searchCalc', (d) => d === '276')) return fail('Open Start and type 23*12.');
        return ran(log, 'searchOpen', (d) => d.endsWith('|bluetooth/printers')) ? ok : fail('Now type printer in Start and open Printers & scanners.');
      },
    },
    {
      id: 'focus',
      title: 'Start a focus session',
      steps: ['In **Settings › System › Notifications**, turn off **Weather**.', 'In **Settings › System › Focus**, set the session to **25** minutes and click **Start focus session**.'],
      hints: ['Open Settings with Windows + I.', 'The − button takes five minutes off.'],
      success: '25 quiet minutes. The bell on the taskbar shows that Do not disturb is on.',
      check: ({ pc }) => {
        const pro = pc.pro!;
        if (!pro.notifOff.includes('Weather')) return fail('Turn off Weather in Settings › System › Notifications.');
        if (!pro.focus) return fail('Now start a focus session: Settings › System › Focus.');
        return pro.focus === 25 ? ok : fail('Set the session to 25 minutes: stop it, change the time and start again.');
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: working faster',
      steps: ['Answer the three questions.'],
      hints: ['Two of the answers are in the tasks you just did.'],
      success: 'You know the moves. Now pick three and use them all week.',
      quiz: FASTER,
      check: ({ answers }) => quizCheck('quiz', FASTER, answers),
    },
  ],
  build: () => newWin(newWin(newWin(proPc(), 'excel', { file: DOWNTIME }), 'outlook'), 'teams'),
};

export default di1;
