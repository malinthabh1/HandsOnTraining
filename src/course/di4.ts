import { newWin } from '../pc/model';
import { DOWNTIME, fail, INSTALLERS, ok, proPc, ran } from './pciData';
import { at, edgeWin } from './pcData';
import { INTRANET } from '../pc/sites';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const HEALTH: QuizQuestion[] = [
  {
    q: 'Your PC is acting strangely. Why choose Restart rather than Shut down?',
    options: ['Restart is quicker', 'Restart loads Windows fresh, while Shut down may save part of it', 'Shut down deletes your files'],
    answer: 1,
    why: 'With Fast Startup, shutting down keeps part of Windows to start quickly, problems included. A restart clears more.',
  },
  {
    q: 'In Task Manager you see “Desktop Window Manager” using some memory. What do you do?',
    options: ['End it to save memory', 'Leave it: don’t end what you don’t recognise', 'Uninstall it'],
    answer: 1,
    why: 'It’s part of Windows. End only the app that’s frozen, and ask IT about names you don’t know.',
  },
  {
    q: 'You can’t hear anyone in a Teams call. What do you check first?',
    options: ['The output device in Teams', 'Windows Update', 'The Recycle Bin'],
    answer: 0,
    why: 'Most often Teams is playing through another device, such as a headset in your bag. Then look in Settings › System › Sound.',
  },
];

const di4: PcModule = {
  id: 'di4',
  num: 4,
  app: 'pc',
  course: 'pci',
  title: 'Keep your PC healthy',
  tagline: 'Task Manager, storage, first fixes, updates, displays and accessibility',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Task Manager',
      body: [
        'Open it with [[Ctrl + Shift + Esc]], or right-click **Start**. Click **CPU** or **Memory** to sort: whatever slows the PC goes to the top.',
        '**End task** closes a frozen app. Anything unsaved in it is lost, so wait a minute first. Don’t end processes you don’t recognise: ask IT.',
        '**Startup apps** lists what starts when you sign in. Disable what you don’t need and signing in gets faster.',
      ],
    },
    {
      title: 'Storage and cleanup',
      body: [
        'A nearly full drive slows the PC and blocks updates. Keep 10 to 15% free. **Settings › System › Storage** shows what uses the space.',
        '**Cleanup recommendations** finds temporary files. **Storage Sense** clears them for you, on its own.',
        'The two biggest wins are usually old OneDrive folders (**Free up space**) and old installers in Downloads (sort by size).',
      ],
    },
    {
      title: 'The first five checks',
      table: {
        head: ['Problem', 'Try first', 'Then'],
        rows: [
          ['Slow or frozen', 'Close apps and tabs, then restart', 'Task Manager: what’s using CPU or memory?'],
          ['No internet', 'Wi-Fi off and on; try another site', 'Settings › Network & internet › Advanced › Network reset'],
          ['No sound in Teams', 'The output device in Teams', 'Settings › System › Sound'],
          ['Printer not working', 'Paper, power, the right printer', 'Remove the printer and add it again'],
          ['App keeps crashing', 'Restart; install updates', 'Settings › Apps › Installed apps › ⋯ › Advanced options: Repair'],
        ],
      },
      tip: 'Still stuck? Open the Get Help app, then tell IT, with a screenshot and what you’ve already tried.',
    },
    {
      title: 'Updates and restarts',
      body: [
        'Updates close security holes, so don’t put them off for weeks. Set **active hours** and Windows won’t restart while you work, or schedule the restart for lunch.',
        'If something’s wrong, choose **Restart**, not Shut down: it loads Windows fresh. Do it at least once a week.',
      ],
    },
    {
      title: 'Screens and accessibility',
      keys: [
        ['Win + P', 'Duplicate, or Extend onto a second screen'],
        ['Win + Plus', 'Magnifier: zoom in'],
        ['Win + Esc', 'Close Magnifier'],
        ['Win + Ctrl + L', 'Live captions for any sound on the PC'],
        ['Win + H', 'Voice typing in any text box'],
      ],
      body: ['**Scale** (System › Display) makes everything bigger. **Text size** (Accessibility) makes only the text bigger. **Night light** warms the colours in the evening, and Personalisation › Colours has dark mode.'],
    },
  ],
  tasks: [
    {
      id: 'taskmgr',
      title: 'End a frozen app',
      steps: ['Excel isn’t responding. Open Task Manager: [[Ctrl + Shift + Esc]] on the on-screen keyboard, or right-click **Start**.', 'Click **CPU** to sort by it.', 'Select **Excel – Downtime Log** and click **End task**.'],
      hints: ['On your real keyboard, Ctrl + Shift + Esc opens your own Task Manager.', 'The Status column says Not responding.'],
      success: 'Excel was using more than a third of the processor. Now it’s free.',
      check: ({ pc, log }) => {
        if (!ran(log, 'taskSort', (d) => d === 'cpu')) return fail('Open Task Manager and click the CPU heading to sort by it.');
        return pc.wins.some((w) => w.frozen) ? fail('Select Excel – Downtime Log in Task Manager and click End task.') : ok;
      },
    },
    {
      id: 'startup',
      title: 'Speed up signing in',
      steps: ['In Task Manager, open **Startup apps**.', 'Disable **Music Player** and **Game Launcher**.'],
      hints: ['Select an app, then click Disable at the top right.', 'Or use Settings › Apps › Startup.'],
      success: 'Two fewer apps to wait for every morning. They still open when you want them.',
      check: ({ pc }) => {
        const s = pc.pro!.startup;
        if (s['Music Player']) return fail('Disable Music Player in Task Manager › Startup apps.');
        if (s['Game Launcher']) return fail('Disable Game Launcher too.');
        return s['Windows Security notification icon'] && s.OneDrive ? ok : fail('Leave OneDrive and the Windows Security icon enabled: they keep your files and PC safe.');
      },
    },
    {
      id: 'storage',
      title: 'Clean up temporary files',
      steps: ['Open **Settings › System › Storage**.', 'Turn on **Storage Sense**.', 'Open **Cleanup recommendations**, tick **Temporary files** and click **Clean up**.'],
      hints: ['Type storage in Start to go straight there.', 'Look at the bar: this drive is almost full.'],
      success: 'Over six gigabytes back, and Storage Sense keeps it that way.',
      check: ({ pc }) => {
        if (!pc.pro!.sense) return fail('Turn on Storage Sense in Settings › System › Storage.');
        return pc.pro!.temp ? fail('Open Cleanup recommendations, tick Temporary files and click Clean up.') : ok;
      },
    },
    {
      id: 'downloads',
      title: 'Clear old installers out of Downloads',
      steps: ['Open **Downloads** in File Explorer and sort by **Size**.', 'Delete **Old printer setup** and **Video player setup**. Keep the other files.'],
      hints: ['Click the Size heading, or use Sort ▾ › Size.', 'An installer has done its job once the app is installed.'],
      success: 'Installers are often the biggest files in Downloads, and nobody misses them.',
      check: ({ pc }) => {
        if (pc.exView.sort !== 'size') return fail('Sort Downloads by size: Sort ▾ › Size, or click the Size heading.');
        if (INSTALLERS.some((p) => pc.fs[p])) return fail('Delete Old printer setup and Video player setup in Downloads.');
        return ['Downloads/Invoice 4471.pdf', 'Downloads/Invoice 4472.pdf', 'Downloads/Supplier price list.xlsx'].every((p) => pc.fs[p]) ? ok : fail('You deleted a file you still need. Restore it from the Recycle Bin.');
      },
    },
    {
      id: 'fix',
      title: 'Fix a crashing app and a stubborn printer',
      steps: ['Outlook keeps crashing. In **Settings › Apps › Installed apps**, click **⋯** next to **Outlook**, then **Advanced options**, then **Repair**.', 'The printer doesn’t answer. In **Settings › Bluetooth & devices › Printers & scanners**, remove **Floor 2 printer**, then add it again.'],
      hints: ['Repair keeps the app’s data. Reset deletes it.', 'After removing it, click Add, then Add device.', 'On some PCs Outlook is part of Microsoft 365 in this list. There, choose Modify, then Quick Repair.'],
      success: 'Two problems fixed without waiting for IT.',
      check: ({ pc, log }) => {
        if (!pc.pro!.repaired.includes('Outlook')) return fail('Repair Outlook: Settings › Apps › Installed apps › ⋯ › Advanced options › Repair.');
        const rm = at(log, 'setting', (d) => d === 'printerRemove');
        if (rm < 0) return fail('Remove Floor 2 printer in Settings › Bluetooth & devices › Printers & scanners.');
        return at(log, 'setting', (d) => d === 'printerAdd', rm) >= 0 ? ok : fail('Now add the printer again: click Add, then Add device.');
      },
    },
    {
      id: 'updates',
      title: 'Update at a time that suits you',
      steps: ['Open **Settings › Windows Update**.', 'Under **Active hours**, click **Set manually** and choose **08:00** to **18:00**.', 'Schedule the restart for **12:30**.'],
      hints: ['The two lists are the start and the end of your working day.', 'Pick 12:30 next to Schedule the restart, then click Schedule.'],
      success: 'The update installs over lunch, and never in the middle of your work.',
      check: ({ pc }) => {
        const p = pc.pro!;
        if (!p.activeHours || p.activeHours[0] !== 8 || p.activeHours[1] !== 18) return fail('Set active hours to 08:00 to 18:00 in Settings › Windows Update.');
        if (pc.settings.updates === 'done') return ok;
        return p.restartAt === '12:30' ? ok : fail('Schedule the restart for 12:30.');
      },
    },
    {
      id: 'display',
      title: 'Use a second screen and bigger text',
      steps: ['Press [[Win + P]] and choose **Extend**.', 'In **Settings › Accessibility**, set **Text size** to **120%**.'],
      hints: ['Duplicate shows the same picture twice. Extend gives you more room.', 'Text size is at the top of the Accessibility page.'],
      success: 'More room to work, and text you can read without leaning in.',
      check: ({ pc }) => {
        if (pc.pro!.project !== 'extend') return fail('Press Windows + P and choose Extend.');
        return pc.pro!.textSize === 120 ? ok : fail('Set Text size to 120% in Settings › Accessibility.');
      },
    },
    {
      id: 'access',
      title: 'Try Magnifier and Live captions',
      steps: ['Press [[Win + Plus]] to zoom in. Move the mouse to look around.', 'Press [[Win + Esc]] to close Magnifier.', 'Turn on Live captions with [[Win + Ctrl + L]].'],
      hints: ['Use the on-screen keyboard for all three.', 'Captions appear in a black bar at the top.'],
      success: 'Useful for small print, noisy rooms, and meetings in a second language.',
      check: ({ pc, log }) => {
        if (!ran(log, 'magnifier', (d) => Number(d) > 100)) return fail('Press Windows + Plus to open Magnifier.');
        if (pc.pro!.zoom > 100) return fail('Now close Magnifier: Windows + Esc.');
        return ran(log, 'captions', (d) => d === 'on') ? ok : fail('Turn on Live captions: Windows + Ctrl + L.');
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: a healthy PC',
      steps: ['Answer the three questions.'],
      hints: ['The first five checks are in the notes.'],
      success: 'You can fix most problems now, and tell IT exactly what you tried for the rest.',
      quiz: HEALTH,
      check: ({ answers }) => quizCheck('quiz', HEALTH, answers),
    },
  ],
  build: () => {
    const p = proPc();
    const apps = newWin(newWin(newWin({ ...p, settings: { ...p.settings, updates: 'pending' } }, 'outlook', { state: 'min' }), 'teams', { state: 'min' }), 'edge', { ...edgeWin([INTRANET]), state: 'min' });
    return newWin(apps, 'excel', { file: DOWNTIME, frozen: true });
  },
};

export default di4;
