import { newWin } from '../pc/model';
import { INTRANET, OUTPUT, TARGETS } from '../pc/sites';
import { edgeWin } from './pcData';
import { archiveOnline, DOWNTIME, fail, hasSplit, hasTabGroup, NOV_PDFS, ok, photosRenamed, pinnedCount, proPc, searchFinds, shotOf, threeSnapped } from './pciData';
import { type PcModule } from './types';

const di6: PcModule = {
  id: 'di6',
  num: 6,
  app: 'pc',
  course: 'pci',
  title: 'Try it: one computer, every skill',
  tagline: 'Final project: set up your desktops, tidy your files, organise Edge and check the PC',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The project',
      body: [
        'Set up a computer the way a power user would: a screen arranged for the job, files found and named in seconds, tabs in order, and a quick health check with proof.',
        'The steps say what to do, not every click. Do the tasks in any order. Each one checks the computer as you leave it.',
      ],
      tip: 'Stuck? The earlier modules have the steps, and each task has hints.',
    },
    {
      title: 'Your checklist',
      table: {
        head: ['Task', 'Remember', 'Module'],
        rows: [
          ['Two desktops and a Snap layout', 'Windows + Ctrl + D · Windows + Z', '1'],
          ['Three pinned clipboard items', 'Windows + V, then 📌', '1'],
          ['Last month’s PDFs in one search', 'ext: and datemodified:', '2'],
          ['Photos renamed, archive online', 'Ctrl + A, F2 · Free up space', '2'],
          ['A tab group and split screen', 'Right-click a tab · ◫', '3'],
          ['Three screenshots', 'Windows + Shift + S', '4'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'desks',
      title: 'Set up your workspace',
      steps: ['Arrange **three windows** with a Snap layout.', 'Make a **second desktop** for focused work.'],
      hints: ['Windows + Z on a window, then fill the zones with Snap Assist.', 'Windows + Ctrl + D makes a new desktop.'],
      success: 'Daily work on one desktop, room to think on the other.',
      check: ({ pc }) => {
        const s = threeSnapped(pc);
        if (!s.pass) return s;
        return pc.pro!.desks.length > 1 ? ok : fail('Make a new desktop: Windows + Ctrl + D.');
      },
    },
    {
      id: 'clip',
      title: 'Pin three things you paste often',
      steps: ['Open clipboard history and pin **three** items.'],
      hints: ['Windows + V on the on-screen keyboard.', 'A pinned item has a blue border.'],
      success: 'They’ll still be there after every restart.',
      check: ({ pc }) => (pinnedCount(pc) >= 3 ? ok : fail(`${pinnedCount(pc)} of 3 items are pinned. Press Windows + V and click 📌.`)),
    },
    {
      id: 'pdfs',
      title: 'Find every PDF changed last month',
      steps: ['Search **Documents** once, for PDFs changed **last month**.', 'Leave the results on screen.'],
      hints: ['Two filters in one search: ext: and datemodified:', 'ext:.pdf datemodified:last month'],
      success: 'One search instead of three folders.',
      check: ({ pc }) => searchFinds(pc, NOV_PDFS, 'pdf'),
    },
    {
      id: 'files',
      title: 'Tidy the photos and the old archive',
      steps: ['Rename all the photos in **Pictures › Gemba walk** to `Gemba photo`, in one go.', 'Free up the space that **Documents › 2024 archive** takes on this PC.'],
      hints: ['Ctrl + A, F2, type the name, Enter.', 'Right-click the folder: Free up space.'],
      success: 'Clear names, and six gigabytes back.',
      check: ({ pc }) => {
        const r = photosRenamed(pc);
        return r.pass ? archiveOnline(pc) : r;
      },
    },
    {
      id: 'edge',
      title: 'Organise Edge for month end',
      steps: ['Put at least **two tabs** in a group and give it a name.', 'Show **two pages side by side** in one tab.'],
      hints: ['Right-click a tab › Add tab to new group.', 'Split screen is the ◫ button.'],
      success: 'Everything for month end under one name, two pages at a time.',
      check: ({ pc }) => {
        const g = hasTabGroup(pc);
        return g.pass ? hasSplit(pc) : g;
      },
    },
    {
      id: 'health',
      title: 'Check the PC and keep proof',
      steps: ['Open **Task Manager** and take a screenshot of it.', 'Do the same for **Settings › System › Storage** and **Settings › Windows Update**.'],
      hints: ['Windows + Shift + S, choose Window, then click the window.', 'Clipboard history shows the screenshots you’ve taken.'],
      success: 'Three checks, three screenshots: just what IT would ask for.',
      check: ({ pc, log }) => {
        if (!shotOf(pc, log, 'Task Manager')) return fail('Open Task Manager and take a screenshot of it: Windows + Shift + S.');
        if (!shotOf(pc, log, 'System › Storage')) return fail('Open Settings › System › Storage and take a screenshot of it.');
        return shotOf(pc, log, 'Settings: Windows Update') ? ok : fail('Open Settings › Windows Update and take a screenshot of it.');
      },
    },
  ],
  build: () => newWin(newWin(newWin(newWin(proPc(), 'edge', edgeWin([INTRANET, OUTPUT, TARGETS])), 'excel', { file: DOWNTIME }), 'outlook'), 'teams'),
};

export default di6;
