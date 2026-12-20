import { baseName } from '../pc/model';
import { basePc, CHECKLIST, DOC1, DOCS, DRAFT, fail, FINANCE, hasTraining, INVOICES, LOG, ok, ran, USB_FILE, ZIP } from './pcData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const HABITS: QuizQuestion[] = [
  {
    q: 'Where should you save work files?',
    options: ['On the desktop', 'In OneDrive (Documents), where they’re backed up', 'In Downloads'],
    answer: 1,
    why: 'OneDrive keeps a copy in the cloud: if the computer breaks, your files are safe, and you can open them anywhere.',
  },
  {
    q: 'Which file name is best?',
    options: ['Doc1.docx', 'final FINAL v2.docx', '2026-11 Line 3 output report.docx'],
    answer: 2,
    why: 'Say what’s in the file, and put dates as year-month first so files sort in order.',
  },
  {
    q: 'You’re done copying files to a USB drive. What next?',
    options: ['Pull it out', 'Eject it first, then pull it out', 'Shut down the computer'],
    answer: 1,
    why: 'Eject makes sure everything is written to the drive. Pulling it out too early can break the files.',
  },
];

const pc3: PcModule = {
  id: 'd3',
  num: 3,
  app: 'pc',
  course: 'pc',
  title: 'File Explorer',
  tagline: 'Folders, renaming, the Recycle Bin, moving files, ZIPs, USB drives and OneDrive',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Find your way around',
      body: [
        'Open **File Explorer** with [[Win + E]] or the folder icon on the taskbar.',
        'The **navigation pane** on the left: Home, OneDrive, Desktop, Downloads, Documents, Pictures, This PC (with USB drives) and the Recycle Bin.',
        'The **address bar** shows where you are: click a part of it to go back up. **←** goes back, **↑** goes up one folder.',
        'The **search box** searches the folder you’re in. `ext:.pdf` finds only PDFs.',
      ],
    },
    {
      title: 'Folders and names',
      body: [
        'New folder: [[Ctrl + Shift + N]], or New ▾ › Folder. Type its name and press Enter.',
        'Rename: select the file and press [[F2]]. Windows selects the name but not the **extension** (.docx, .pdf), so the file still opens in the right app.',
        'Names can’t contain \\ / : * ? " < > |',
      ],
      tip: 'View › Show › File name extensions shows extensions, so you can tell report.pdf from report.docx.',
    },
    {
      title: 'Select, move and copy',
      body: [
        'Click selects one file. [[Ctrl]] + click adds or removes files one by one. [[Shift]] + click selects everything between two files. [[Ctrl + A]] selects all.',
        '**Move**: [[Ctrl + X]] (cut), go to the folder, [[Ctrl + V]] (paste). **Copy**: [[Ctrl + C]] then [[Ctrl + V]].',
        'Dragging moves files on the same drive, and copies them to another drive (like a USB stick).',
        'Made a mistake? [[Ctrl + Z]] undoes it.',
      ],
    },
    {
      title: 'Delete and get it back',
      body: [
        '[[Delete]] sends files to the **Recycle Bin**. Open it, select the file and click **Restore** to put it back where it was.',
        'Files deleted from a USB drive don’t go to the Recycle Bin: they’re gone. So is anything you delete with [[Shift + Delete]].',
      ],
    },
    {
      title: 'ZIP files, USB drives and OneDrive',
      body: [
        'A **ZIP** file holds files packed together. Right-click it › **Extract All** to unpack them into a normal folder.',
        'A **USB drive** appears under This PC. When you’re done, **eject** it (right-click › Eject) before you pull it out.',
        'OneDrive shows each file’s status: ☁ online only (needs the internet), ✓ on this PC, ● always kept on this device. Right-click › **Always keep on this device** for files you need offline.',
      ],
      keys: [
        ['Ctrl + Shift + N', 'New folder'],
        ['F2', 'Rename'],
        ['Ctrl + C / X / V', 'Copy, cut, paste'],
        ['Ctrl + Z', 'Undo'],
        ['Delete', 'Send to the Recycle Bin'],
        ['Alt + Up', 'Up one folder'],
      ],
    },
  ],
  tasks: [
    {
      id: 'folder',
      title: 'Make a Training folder in Documents',
      steps: ['Open **File Explorer** and go to **Documents**.', 'Press [[Ctrl + Shift + N]] (or New ▾ › Folder).', 'Type `Training` and press [[Enter]].'],
      hints: ['Documents is in the navigation pane on the left.', 'If you clicked away, select the new folder and press F2 to rename it.'],
      success: 'One folder per topic keeps files easy to find.',
      check: ({ pc }) => hasTraining(pc),
    },
    {
      id: 'rename',
      title: 'Rename Doc1 and keep its extension',
      steps: [`In Documents, select **Doc1** and press [[F2]].`, `Type \`Line 3 checklist\` and press [[Enter]].`],
      hints: ['F2 selects only the name, not .docx.', 'If Windows warns about changing the extension, choose No and try again.'],
      success: 'A clear name says what’s inside. The extension tells Windows which app opens it.',
      check: ({ pc }) => {
        if (pc.fs[`${DOCS}/${CHECKLIST}`]) return ok;
        if (pc.fs[`${DOCS}/Line 3 checklist`]) return fail('The file lost its .docx extension. Rename it again and keep .docx at the end.');
        if (pc.fs[DOC1]) return fail('Rename Doc1 to Line 3 checklist: select it in Documents and press F2.');
        return fail('Rename the file to exactly Line 3 checklist.docx.');
      },
    },
    {
      id: 'bin',
      title: 'Delete a file, then restore it',
      steps: ['In Documents, select **Old draft** and press [[Delete]].', 'Open the **Recycle Bin** (navigation pane), select Old draft and click **Restore**.'],
      hints: ['The Recycle Bin is at the bottom of the navigation pane.', 'Restore puts the file back in the folder it came from.'],
      success: 'The Recycle Bin is your safety net, but only for files on this computer.',
      check: ({ log, pc }) => {
        if (!ran(log, 'delete', (d) => d.split('|').includes(baseName(DRAFT)))) return fail('Delete Old draft in Documents: select it and press Delete.');
        if (!pc.fs[DRAFT]) return fail('Now restore Old draft from the Recycle Bin.');
        return ok;
      },
    },
    {
      id: 'move',
      title: 'Move the two invoices into Finance',
      steps: ['Go to **Downloads**.', `Click **${INVOICES[0].replace('.pdf', '')}**, then [[Ctrl]] + click **${INVOICES[1].replace('.pdf', '')}**.`, 'Press [[Ctrl + X]], open **Documents › Finance**, and press [[Ctrl + V]].'],
      hints: ['Keep Ctrl held down while you click the second file.', 'Or drag the selected files onto Finance.'],
      success: 'Ctrl + click picks exactly the files you want; cut and paste moves them.',
      check: ({ log, pc }) => {
        const there = INVOICES.filter((n) => pc.fs[`${FINANCE}/${n}`]);
        if (there.length < 2) return fail('Move both invoices from Downloads into Documents › Finance.');
        if (INVOICES.some((n) => pc.fs[`Downloads/${n}`])) return fail('The invoices are still in Downloads too. Move them (Ctrl + X), don’t copy them.');
        if (!ran(log, 'select', (d) => d.startsWith('ctrl:'))) return fail('Moved. Next time, select both with Ctrl + click: try it once more on any two files.');
        return ok;
      },
    },
    {
      id: 'view',
      title: 'Sort by date and use Details view',
      steps: ['Go to **Downloads**.', 'Click **Sort ▾ › Date modified**.', 'Make sure **View ▾ › Details** is chosen.'],
      hints: ['Or click the Date modified column heading.', 'Details shows name, date, type and size in columns.'],
      success: 'Newest first is the quickest way to find what you just downloaded.',
      check: ({ pc }) => {
        if (pc.exView.sort !== 'modified') return fail('Sort by Date modified: Sort ▾ › Date modified.');
        if (pc.exView.view !== 'details') return fail('Switch to Details view: View ▾ › Details.');
        return ok;
      },
    },
    {
      id: 'zip',
      title: 'Extract the training photos',
      steps: ['In Downloads, right-click **Training photos** (a ZIP file) and choose **Extract All**.', 'Click **Extract**.'],
      hints: ['ZIP files have a zipper on their icon.', 'The extracted folder opens when it’s done.'],
      success: 'Always extract before you work on files from a ZIP.',
      check: ({ pc }) => {
        const dest = ZIP.replace(/\.zip$/i, '');
        if (pc.fs[dest]?.kind !== 'folder' || !Object.keys(pc.fs).some((p) => p.startsWith(dest + '/'))) return fail('Right-click Training photos in Downloads and choose Extract All.');
        return ok;
      },
    },
    {
      id: 'usb',
      title: 'Copy from the USB drive, then eject it',
      steps: [`Open **USB Drive (E:)** (in the navigation pane).`, `Drag **${USB_FILE.replace('.pptx', '')}** onto **Documents**, or copy and paste it there.`, 'Right-click USB Drive (E:) and choose **Eject**.'],
      hints: ['Dragging to another drive copies the file: the original stays on the USB drive.', 'Eject is also on the ⏏ icon on the taskbar.'],
      success: 'Copied safely, and ejected before it comes out.',
      check: ({ pc }) => {
        if (!pc.fs[`${DOCS}/${USB_FILE}`]) return fail('Copy Line 4 plan from USB Drive (E:) into Documents.');
        if (pc.usb !== 'ejected') return fail('Now eject the USB drive: right-click USB Drive (E:) › Eject.');
        return ok;
      },
    },
    {
      id: 'cloud',
      title: 'Keep the downtime log on this device',
      steps: ['In Documents, find **Downtime log**: its ☁ icon means it’s online only.', 'Right-click it and choose **Always keep on this device**.'],
      hints: ['The status column is between the name and the date.', 'A solid green tick means it’s always on this device.'],
      success: 'Now it opens even without the internet.',
      check: ({ pc }) => (pc.fs[LOG]?.cloud === 'always' ? ok : fail('Right-click Downtime log in Documents and choose Always keep on this device.')),
    },
    {
      id: 'ext',
      title: 'Show file name extensions',
      steps: ['Click **View ▾ › Show › File name extensions**.'],
      hints: ['It’s a tick in the View menu.'],
      success: 'Now you can see whether a file is .pdf, .docx or something unexpected like .exe.',
      check: ({ pc }) => (pc.exView.ext ? ok : fail('Turn on View ▾ › Show › File name extensions.')),
    },
    {
      id: 'habits',
      title: 'Quick check: good file habits',
      steps: ['Answer the three questions.'],
      hints: ['Think about what happens if the computer breaks.'],
      success: 'Save to OneDrive, name files clearly, eject USB drives.',
      quiz: HABITS,
      check: ({ answers }) => quizCheck('habits', HABITS, answers),
    },
  ],
  build: () => basePc({ usb: 'in' }),
};

export default pc3;
