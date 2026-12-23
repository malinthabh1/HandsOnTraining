import { newWin } from '../pc/model';
import { archiveOnline, DOCS, FAKE_PDF, fail, fakeInvoice, FULL_PLAN, NOV_PDFS, ok, OUTSIDER, photosRenamed, PLAN, proPc, ran, REPORT_DOCS, searchFinds } from './pciData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const FILES: QuizQuestion[] = [
  {
    q: 'Which search finds Excel files changed last week?',
    options: ['ext:.xlsx datemodified:last week', 'excel last week', 'kind:excel AND week'],
    answer: 0,
    why: 'ext: limits the file type and datemodified: the period. Put both in one search and a file must match both.',
  },
  {
    q: 'You need to send a colleague a 400 MB video. What’s best?',
    options: ['Zip it and attach it to an email', 'Share a OneDrive link', 'Split it into ten emails'],
    answer: 1,
    why: 'Video hardly shrinks in a zip, and email has size limits. A link works for any size, and you can remove the access later.',
  },
  {
    q: 'You choose Free up space on a OneDrive folder. Where are the files now?',
    options: ['Deleted for good', 'In the Recycle Bin', 'Online: they still show, and download when you open them'],
    answer: 2,
    why: 'Free up space keeps the files in OneDrive and removes only the copy on this PC. Always keep on this device does the opposite.',
  },
];

const withFake = () => {
  const p = proPc();
  return { ...p, fs: { ...p.fs, ...fakeInvoice } };
};

const di2: PcModule = {
  id: 'di2',
  num: 2,
  app: 'pc',
  course: 'pci',
  title: 'Files like a pro',
  tagline: 'Search filters, Explorer’s hidden features, bulk rename, archives and OneDrive',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Search with filters',
      body: ['File Explorer’s search box understands filters, and you can put several in one search. Search from the highest folder that makes sense: it looks in every folder inside.'],
      table: {
        head: ['Type this', 'Finds'],
        rows: [
          ['ext:.pdf', 'One file type'],
          ['datemodified:this week', 'Files changed in a period: today, last week, last month, this year'],
          ['size:>10MB', 'Large files (or size:<100KB for small ones)'],
          ['"line output"', 'Names with that exact phrase'],
          ['kind:picture', 'A kind of file: picture, document, video, folder'],
          ['report NOT draft', 'Leaves a word out. OR finds either word'],
        ],
      },
      tip: 'Write NOT and OR in capitals. For example: ext:.xlsx datemodified:this month NOT draft',
    },
    {
      title: 'See more in File Explorer',
      body: [
        'The **Preview pane** ([[Alt + P]]) shows what’s in a file without opening it. The **Details pane** ([[Alt + Shift + P]]) shows its size, dates and who it’s shared with.',
        'In **View › Show**, turn on **File name extensions**: that’s how you spot a program dressed up as a document, such as `invoice.pdf.exe`. **Hidden items** shows files Windows normally hides.',
        '**Sort › Group by** tidies a busy folder by type or date. **Copy as path** ([[Ctrl + Shift + C]]) copies a file’s full address, ready to paste in a message or a form.',
      ],
    },
    {
      title: 'Rename many files at once',
      body: ['Select the files, press [[F2]], type one name and press [[Enter]]. Windows numbers them: `Gemba photo (1)`, `(2)`, `(3)`… Sort the folder first, so the numbers follow the order you want. [[Ctrl + Z]] straight away undoes it all.'],
      tip: 'Need find and replace in names? PowerToys PowerRename does it, if IT allows it.',
    },
    {
      title: 'Archives',
      body: ['Right-click › **Compress to** makes a ZIP, 7z or TAR file. ZIP opens everywhere, so use it unless someone asks for another. Files inside an archive are read-only: **Extract All** before you edit.'],
      tip: 'For large files, a OneDrive link beats an attachment.',
    },
    {
      title: 'OneDrive features worth knowing',
      table: {
        head: ['Feature', 'What it does'],
        rows: [
          ['Free up space', 'Keeps files online only, so they take no room on this PC'],
          ['Always keep on this device', 'Keeps a copy for working without internet'],
          ['Version history', 'Brings back an earlier copy of a file'],
          ['Manage access', 'Shows who can open a file, and removes them'],
          ['Online recycle bin', 'Restores deleted OneDrive files from the web'],
          ['Add shortcut to My files', 'Puts a team’s SharePoint folder in your OneDrive'],
          ['Restore your OneDrive', 'Rolls everything back to a date, after a mistake or malware'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'search',
      title: 'Find last month’s PDFs with one search',
      steps: ['Open **Documents** in File Explorer.', 'In the search box, type `ext:.pdf datemodified:last month`.', 'Leave the results on screen: there are four, from three different folders.'],
      hints: ['The search box is at the top right of File Explorer.', 'It’s 1 December on this computer, so last month is November.'],
      success: 'Four files from three folders, without opening one of them.',
      check: ({ pc }) => searchFinds(pc, NOV_PDFS, 'pdf'),
    },
    {
      id: 'filters',
      title: 'Leave out the drafts',
      steps: ['Still in **Documents**, search for `report NOT draft kind:document`.', 'Leave the two results on screen.'],
      hints: ['NOT has to be in capitals.', 'kind:document leaves out the Reports folder.'],
      success: 'NOT is the quickest way to clear drafts and copies out of your results.',
      check: ({ pc }) => searchFinds(pc, REPORT_DOCS, 'report'),
    },
    {
      id: 'fake',
      title: 'Spot the fake invoice',
      steps: ['Open **Downloads** and turn on the Preview pane ([[Alt + P]]). Click each invoice to see what’s in it.', 'One shows no preview. Turn on **View › Show › File name extensions** and look at its full name.', 'Delete the file that’s really a program.'],
      hints: ['A real invoice ends in .pdf. A program ends in .exe.', 'Select the fake and press Delete. Don’t open it.'],
      success: 'It was Delivery invoice.pdf.exe all along. With extensions showing, that trick doesn’t work on you.',
      check: ({ pc, log }) => {
        if (pc.pro!.pane !== 'preview' && !ran(log, 'pane', (d) => d === 'preview')) return fail('Turn on the Preview pane: Alt + P, or View ▾ › Preview pane.');
        if (!pc.exView.ext) return fail('Turn on View ▾ › Show › File name extensions.');
        if (pc.fs[FAKE_PDF]) return fail('Delete the file in Downloads that ends in .pdf.exe.');
        return pc.fs['Downloads/Invoice 4471.pdf'] && pc.fs['Downloads/Invoice 4472.pdf'] ? ok : fail('You deleted a real invoice. Restore it from the Recycle Bin.');
      },
    },
    {
      id: 'tidy',
      title: 'Group a folder and share a file’s path',
      steps: ['In **Downloads**, choose **Sort › Group by › Type**.', 'Select **Supplier price list** and press [[Ctrl + Shift + C]].', 'In **Teams**, open the chat with **Rania Fernando**, paste the path and send it.'],
      hints: ['Copy as path is also in the right-click menu.', 'Click in the message box, then press Ctrl + V.'],
      success: 'Nobody has to ask “where exactly is that file?” again.',
      check: ({ pc }) => {
        if (pc.pro!.groupBy !== 'type') return fail('In Downloads, choose Sort ▾ › Group by › Type.');
        const sent = Object.entries(pc.teams.chats).flatMap(([id, m]) => m.filter((x) => x.from === 'me' && /C:\\.*Supplier price list\.xlsx/.test(x.text)).map(() => id));
        if (sent.includes('rania')) return ok;
        return sent.length ? fail('The path went to another chat. Send it to Rania Fernando.') : fail('Copy the path of Supplier price list (Ctrl + Shift + C), then paste it in the chat with Rania Fernando and send it.');
      },
    },
    {
      id: 'rename',
      title: 'Rename five photos in one go',
      steps: ['Open **Pictures › Gemba walk**.', 'Select all the photos ([[Ctrl + A]]) and press [[F2]].', 'Type `Gemba photo` and press [[Enter]].'],
      hints: ['Click an empty part of the file list first, so the keys go to File Explorer.', 'Made a mistake? Ctrl + Z undoes the whole rename.'],
      success: 'Five files, one name, numbered in order.',
      check: ({ pc }) => photosRenamed(pc),
    },
    {
      id: 'zip',
      title: 'Compress the photos',
      steps: ['Go up to **Pictures** and right-click the **Gemba walk** folder.', 'Choose **Compress to › ZIP file** and press [[Enter]] to keep the name.'],
      hints: ['Point at Compress to and the choices open beside it.', 'ZIP opens on any computer. 7z and TAR don’t always.'],
      success: 'One file with all five photos in it. The originals are still there.',
      check: ({ pc }) => {
        const packs = Object.entries(pc.fs).filter(([p, e]) => e.zip && Object.keys(e.zip).filter((n) => /\.jpg$/i.test(n)).length >= 5 && /^(Pictures|Desktop|OneDrive)/.test(p));
        if (packs.some(([p]) => p.toLowerCase().endsWith('.zip'))) return ok;
        return packs.length ? fail('That’s a 7z or TAR file. Compress the folder again and choose ZIP file.') : fail('In Pictures, right-click the Gemba walk folder and choose Compress to › ZIP file.');
      },
    },
    {
      id: 'cloud',
      title: 'Free up space on an old folder',
      steps: ['In **Documents**, right-click the **2024 archive** folder.', 'Choose **Free up space**. The files change to a cloud: they’re online only.'],
      hints: ['Free up space is near the bottom of the menu.', 'Don’t delete the folder: online-only files are still yours.'],
      success: 'Six gigabytes back on this PC, and the files open whenever you need them.',
      check: ({ pc }) => archiveOnline(pc),
    },
    {
      id: 'version',
      title: 'Bring back yesterday’s plan and check who can see it',
      steps: ['Someone deleted most of **December plan** this morning. In Documents, right-click it and choose **Version history**.', 'Restore the version Sam Silva saved on 30/11/2026.', 'Right-click it again, choose **Manage access** and remove the person from outside the organisation.'],
      hints: ['Read the text under each version to see which one is complete.', 'Leave Rania’s access as it is.'],
      success: 'The plan is whole again, and only the right people can open it.',
      check: ({ pc }) => {
        const e = pc.fs[PLAN];
        if (!e) return fail('December plan isn’t in Documents any more. Restore it from the Recycle Bin.');
        if (e.body !== FULL_PLAN) return fail('In Documents, right-click December plan, choose Version history and restore Sam Silva’s version from 30/11/2026.');
        if (e.access?.some((a) => a.who === OUTSIDER)) return fail('Right-click December plan, choose Manage access and remove the person outside your organisation.');
        return e.access?.some((a) => a.who.startsWith('Rania')) ? ok : fail('You removed Rania too, and Rania needs the plan. Undo with Ctrl + Z in File Explorer.');
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: files',
      steps: ['Answer the three questions.'],
      hints: ['Look back at the filters table if you need to.'],
      success: 'Search, rename, archive, share: files hold no secrets from you now.',
      quiz: FILES,
      check: ({ answers }) => quizCheck('quiz', FILES, answers),
    },
  ],
  build: () => newWin(withFake(), 'explorer', { ex: { tabs: [{ path: DOCS, back: [], fwd: [] }], tab: 0, sel: [], search: '' }, x: 60, y: 24, w: 1040, h: 600 }),
};

export default di2;
