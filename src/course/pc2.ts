import { at, basePc, fail, ok, ran, snapped } from './pcData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const WINDOWS: QuizQuestion[] = [
  {
    q: 'You need Edge and an Excel file side by side. What’s quickest?',
    options: ['Drag each window’s edges by hand', 'Snap them: Windows + Left on one, Windows + Right on the other', 'Minimise one of them'],
    answer: 1,
    why: 'Snap puts windows on exact halves. Windows + Left/Right, the Snap layouts on the maximise button, or drag a window to the screen’s edge.',
  },
  {
    q: 'Your screen is full of windows and you need a file on the desktop. What do you press?',
    options: ['Windows + D', 'Alt + F4', 'Ctrl + W'],
    answer: 0,
    why: 'Windows + D hides every window to show the desktop. Press it again to bring them all back.',
  },
  {
    q: 'Text is too small to read comfortably. Where do you change it?',
    options: ['Settings › System › Display › Scale', 'Quick Settings › Night light', 'Settings › Bluetooth & devices'],
    answer: 0,
    why: 'Scale makes text, apps and everything else bigger. Night light only makes colours warmer.',
  },
];

const pc2: PcModule = {
  id: 'd2',
  num: 2,
  app: 'pc',
  course: 'pc',
  title: 'Working with Windows',
  tagline: 'Start and search, the taskbar, windows and Snap, Quick Settings and Settings',
  minutes: 20,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Start and search',
      body: [
        'Press the **Windows key** (⊞) or click **Start**, then just start typing: Windows searches apps, settings and files as you type. Press [[Enter]] to open the best match.',
        'Start shows **Pinned** apps and **Recommended** files. **All** lists every app. Right-click an app to **Pin to taskbar** or **Pin to Start**.',
      ],
      tip: 'Typing beats hunting through menus: ⊞, a few letters, Enter.',
    },
    {
      title: 'Windows: minimise, maximise, close',
      body: [
        'Every window has three buttons at the top-right: **–** minimise (hide it on the taskbar), **☐** maximise (fill the screen) and **×** close.',
        'Drag the **title bar** to move a window. Double-click the title bar to maximise or restore it. Drag an edge or corner to resize it.',
        'Click an app on the taskbar to bring its window back, or to minimise it if it’s already in front.',
      ],
    },
    {
      title: 'Snap and switching',
      body: [
        '**Snap** puts windows side by side. Hover over the maximise button and pick a half, press [[Win + Left]] or [[Win + Right]], or drag a window to the edge of the screen.',
        '[[Alt + Tab]] switches between windows: hold Alt, press Tab until the one you want is selected, then let go. On the on-screen keyboard: click Alt, click Tab (again to move), then click Alt to switch.',
        '**Task view** ([[Win + Tab]]) shows all your windows, and lets you make extra desktops.',
      ],
      keys: [
        ['Win + Left / Right', 'Snap the window to the left or right half'],
        ['Win + Up / Down', 'Maximise, or restore and minimise'],
        ['Alt + Tab', 'Switch windows'],
        ['Win + D', 'Show the desktop'],
        ['Win + Tab', 'Task view'],
      ],
    },
    {
      title: 'Quick Settings and Settings',
      body: [
        '**Quick Settings** ([[Win + A]], or click Wi-Fi, volume and battery on the taskbar) has tiles for Wi-Fi, Bluetooth, Airplane mode, Battery saver and Night light, and sliders for brightness and volume.',
        '**Settings** ([[Win + I]]) has everything else. Use its search box, or the pages on the left: System (display, sound), Bluetooth & devices (printers), Network, Privacy & security, Windows Update.',
      ],
      tip: 'Before a Teams call, check Settings › System › Sound: the right microphone and speakers make all the difference.',
    },
  ],
  tasks: [
    {
      id: 'search',
      title: 'Open Edge from search',
      steps: ['Press the Windows key: on the on-screen keyboard, click ⊞ twice. Or click **Start**.', 'Type `edge` and press [[Enter]].'],
      hints: ['The search box in Start fills in as you type.', 'Or click Search on the taskbar.'],
      success: 'Windows key, type, Enter: the fastest way to open anything.',
      check: ({ log }) => (ran(log, 'searchOpen', (d) => d.endsWith('|edge')) ? ok : fail('Open Start, type edge and press Enter.')),
    },
    {
      id: 'pin',
      title: 'Pin Notepad to the taskbar',
      steps: ['Open Start and type `notepad`.', 'Right-click **Notepad** and choose **Pin to taskbar**.'],
      hints: ['Right-click the app in the search results, in Pinned, or in All.', 'Pinned apps stay on the taskbar even when they’re closed.'],
      success: 'Pin the apps you use every day so they’re one click away.',
      check: ({ pc }) => (pc.taskbar.includes('notepad') ? ok : fail('Right-click Notepad in Start and choose Pin to taskbar.')),
    },
    {
      id: 'minmax',
      title: 'Maximise, minimise and bring back a window',
      steps: ['In the Edge window, click **☐** (maximise).', 'Click **–** (minimise). The window hides on the taskbar.', 'Click Edge’s icon on the taskbar to bring it back.'],
      hints: ['The three buttons are at the top-right of the window.', 'Or double-click the title bar to maximise.'],
      success: 'Minimise hides a window without closing it. The taskbar brings it back.',
      check: ({ log }) => {
        if (!ran(log, 'maximise')) return fail('Maximise a window: ☐ at its top-right.');
        const m = at(log, 'minimise');
        if (m < 0) return fail('Now minimise it: – at its top-right.');
        return at(log, 'taskbarRestore', undefined, m) >= 0 || at(log, 'switch', undefined, m) >= 0 ? ok : fail('Bring the window back: click its icon on the taskbar.');
      },
    },
    {
      id: 'snap',
      title: 'Snap Edge and File Explorer side by side',
      steps: ['Open **File Explorer** ([[Win + E]], or its icon on the taskbar).', 'Snap Edge to one half: hover over its ☐ button and pick a half, or press [[Win + Left]].', 'Snap File Explorer to the other half.'],
      hints: ['Click a window first, then press Windows + Left or Right on the on-screen keyboard.', 'You can also drag a window by its title bar right to the screen’s edge.'],
      success: 'Side by side, you can read in one window and work in the other.',
      check: ({ pc }) => snapped(pc),
    },
    {
      id: 'switch',
      title: 'Switch windows and show the desktop',
      steps: ['Press [[Alt + Tab]] to switch to the other window. On the on-screen keyboard: Alt, Tab, then Alt again.', 'Press [[Win + D]] to show the desktop, and again to bring the windows back.'],
      hints: ['With Alt held, each Tab moves to the next window.', 'Or click the thin strip at the far right of the taskbar to show the desktop.'],
      success: 'Alt + Tab to switch, Windows + D to see the desktop.',
      check: ({ log }) => {
        if (!ran(log, 'switch', (d) => d.startsWith('alttab'))) return fail('Switch windows with Alt + Tab.');
        if (!ran(log, 'showDesktop')) return fail('Now show the desktop: Windows + D.');
        return ok;
      },
    },
    {
      id: 'quick',
      title: 'Use Quick Settings',
      steps: ['Click Wi-Fi, volume and battery at the right of the taskbar, or press [[Win + A]].', 'Turn **Bluetooth** off and **Night light** on.'],
      hints: ['A blue tile is on, a white tile is off.', 'Click a tile to switch it.'],
      success: 'Quick Settings: the switches you need most, two clicks away.',
      check: ({ pc }) => {
        if (pc.settings.bluetooth) return fail('Turn Bluetooth off in Quick Settings.');
        if (!pc.settings.nightLight) return fail('Turn Night light on in Quick Settings.');
        return ok;
      },
    },
    {
      id: 'settings',
      title: 'Change the text size and the microphone',
      steps: ['Open **Settings** ([[Win + I]]).', 'In **System › Display**, set **Scale** to **125%**.', 'In **System › Sound**, set the input to **Headset microphone (USB Headset)**.'],
      hints: ['Or type display or microphone in Settings’ search box.', 'Scale and the input device are drop-down lists.'],
      success: 'Bigger text is easier on your eyes, and the right microphone makes Teams calls clear.',
      check: ({ pc }) => {
        if (pc.settings.scale !== 125) return fail('Set Scale to 125% in Settings › System › Display.');
        if (!pc.settings.mic.startsWith('Headset')) return fail('Choose Headset microphone (USB Headset) as the input in Settings › System › Sound.');
        return ok;
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: working with windows',
      steps: ['Answer the three questions.'],
      hints: ['Think about the shortcuts you just used.'],
      success: 'Snap, switch, show the desktop and change settings: the everyday Windows moves.',
      quiz: WINDOWS,
      check: ({ answers }) => quizCheck('quiz', WINDOWS, answers),
    },
  ],
  build: () => basePc(),
};

export default pc2;
