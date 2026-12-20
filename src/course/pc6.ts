import { baseName, extOf, stem } from '../pc/model';
import { MAKER_MANUAL } from '../pc/sites';
import { basePc, fail, hasTraining, lockedAndBack, ok, ran, sentShot, snapped, TRAINING } from './pcData';
import { type PcModule } from './types';

const pc6: PcModule = {
  id: 'd6',
  num: 6,
  app: 'pc',
  course: 'pc',
  title: 'Try it: a morning at your desk',
  tagline: 'Final project: sign in, find a manual safely, file it and share a screenshot',
  minutes: 20,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The project',
      body: [
        'Put everything together in one short job, as you would on a real morning: sign in, set up your screen, find the manual for a new sewing machine from a trusted site, file it with a clear name, and show your team.',
        'Each task checks the computer as you leave it, so you can do them in any order and fix mistakes as you go.',
      ],
      tip: 'Stuck? The earlier modules have the steps. Reset starts the project again.',
    },
    {
      title: 'Your checklist',
      table: {
        head: ['Task', 'Remember'],
        rows: [
          ['Sign in, lock, sign in', 'PIN 1234 · Windows + L on the on-screen keyboard'],
          ['Edge and File Explorer side by side', 'Windows + Left / Right, or the Snap layouts'],
          ['A Training folder in Documents', 'Ctrl + Shift + N'],
          ['The SM-900 manual from the maker’s site', 'Skip the Ad; read the address'],
          ['Move it into Training and give it a clear name', 'Ctrl + X, Ctrl + V, then F2'],
          ['A screenshot in Teams', 'Windows + Shift + S, then Ctrl + V'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'signin',
      title: 'Sign in, lock, and sign in again',
      steps: ['Sign in with your PIN (`1234`).', 'Lock the computer ([[Win + L]]) and sign in again.'],
      hints: ['On the on-screen keyboard: ⊞, then L.', 'Click the lock screen to type the PIN.'],
      success: 'Locking is a habit worth having from day one.',
      check: ({ log, pc }) => lockedAndBack(log, pc),
    },
    {
      id: 'snap',
      title: 'Edge and File Explorer side by side',
      steps: ['Open **Microsoft Edge** and **File Explorer**.', 'Snap one to the left half and the other to the right.'],
      hints: ['Click a window, then Windows + Left or Right.', 'Or hover over ☐ and pick a half.'],
      success: 'Browser on one side, files on the other: ready to work.',
      check: ({ pc }) => snapped(pc),
    },
    {
      id: 'folder',
      title: 'Make a Training folder in Documents',
      steps: ['In File Explorer, go to **Documents**.', 'Make a new folder called `Training`.'],
      hints: ['Ctrl + Shift + N, type the name, Enter.'],
      success: 'A home for everything about the new machines.',
      check: ({ pc }) => hasTraining(pc),
    },
    {
      id: 'download',
      title: 'Download the SM-900 manual from a trusted site',
      steps: ['In Edge, search for `SM-900 manual`.', 'Open the maker’s site, **StitchMaster support** (not the Ad), and download **SM-900 user manual.pdf**.'],
      hints: ['Read the address under each result.', 'The ad wants you to install a program: never do that.'],
      success: 'From the maker’s own site, with no extra programs.',
      check: ({ log }) => {
        if (ran(log, 'runExe') || ran(log, 'keepRisky')) return fail('You kept or ran a program from the fake download site. Reset and download only from StitchMaster support.');
        const got = ran(log, 'download', (d) => d.startsWith(stem(MAKER_MANUAL.name)) && d.includes('stitchmaster'));
        return got ? ok : fail('Download SM-900 user manual.pdf from StitchMaster support: search for SM-900 manual and skip the Ad.');
      },
    },
    {
      id: 'file',
      title: 'Move the manual into Training and name it clearly',
      steps: ['In File Explorer, go to **Downloads**.', 'Move the manual into **Documents › Training**.', 'Rename it so the name says what it is, like `SM-900 sewing machine manual`. Keep .pdf.'],
      hints: ['Ctrl + X in Downloads, Ctrl + V in Training. Or drag it.', 'F2 renames and keeps the extension.'],
      success: 'Filed where your team will look, with a name that says what it is.',
      check: ({ pc }) => {
        const pdfs = Object.keys(pc.fs).filter((p) => p.startsWith(TRAINING + '/') && extOf(p) === '.pdf');
        if (!pdfs.length) return pc.fs[TRAINING] ? fail('Move the manual from Downloads into Documents › Training.') : fail('Make the Training folder in Documents first.');
        const named = pdfs.find((p) => baseName(p) !== MAKER_MANUAL.name && /manual/i.test(baseName(p)) && /sm-?900/i.test(baseName(p)));
        if (!named) return fail('Rename the manual in Training: keep SM-900 and manual in the name, and add what it is, like SM-900 sewing machine manual.');
        if (Object.keys(pc.fs).some((p) => p.startsWith('Downloads/') && baseName(p) === MAKER_MANUAL.name)) return fail('There’s still a copy in Downloads. Move the file (Ctrl + X), don’t copy it.');
        return ok;
      },
    },
    {
      id: 'share',
      title: 'Show your team in Teams',
      steps: ['Take a screenshot of the Training folder with the manual in it: [[Win + Shift + S]].', 'In **Teams**, open **Line supervisors**, press [[Ctrl + V]] and **Send** it.'],
      hints: ['Choose Window in the Snipping Tool bar, then click File Explorer.', 'Add a line like “The SM-900 manual is in Documents › Training.”'],
      success: 'Done! You signed in safely, found and filed a manual from a trusted site, and shared it with your team.',
      check: ({ pc }) => {
        if (!sentShot(pc, 'line')) return fail('Paste a screenshot into the Line supervisors chat in Teams and send it.');
        return sentShot(pc, 'line', (s) => s.some((x) => x.includes('Training'))) ? ok : fail('The screenshot doesn’t show the Training folder. Open it in File Explorer, take the screenshot again, and send it.');
      },
    },
  ],
  build: () => basePc({ session: 'lock' }),
};

export default pc6;
