import { newDoc } from '../word/model';
import { B, finishedBody, ran, T, TITLE } from './wordData';
import { quizCheck, type QuizQuestion, type WordModule } from './types';

const FILES: QuizQuestion[] = [
  {
    q: 'The finished report goes to a customer who only needs to read and print it. Which file do you send?',
    options: ['The .docx', 'A .pdf', 'A .dotx'],
    answer: 1,
    why: 'A PDF looks the same on every device and can’t be changed by accident. Keep the .docx as your working file.',
  },
  {
    q: 'Which file type is a template that people start new documents from?',
    options: ['.dotx', '.docx', '.doc'],
    answer: 0,
    why: '.dotx is a Word template. File › New opens a copy of it, so the template itself stays clean.',
  },
  {
    q: 'AutoSave is Off and you can’t switch it on. Why?',
    options: ['The document has no headings yet', 'The file isn’t saved in OneDrive or SharePoint', 'AutoSave only works in the desktop app'],
    answer: 1,
    why: 'AutoSave works for files in OneDrive or SharePoint, in the browser and on desktop. Save the file there first.',
  },
];

const word1: WordModule = {
  id: 'w1',
  num: 1,
  app: 'word',
  course: 'word',
  title: 'Getting started',
  tagline: 'The Word window, saving to OneDrive, moving around and selecting text',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The Word window',
      body: [
        '**AutoSave and the file name** sit at the top left. AutoSave is on whenever the file is in OneDrive or SharePoint: every change is saved.',
        'The **Search** box (Alt + Q) finds any command: type “page numbers” or “word count” instead of hunting through tabs.',
        'The **ribbon** groups commands into tabs. **Home** has most of what you need every day.',
        'The **status bar** at the bottom shows the page you are on and the word count. Click the word count for details.',
      ],
      tip: 'This practice works like Word for the web. Everything in the course also works in the Word desktop app.',
    },
    {
      title: 'Create, save and name',
      body: [
        '**File › New › Blank document**, or pick a template to save time.',
        'Save to **OneDrive** or SharePoint: AutoSave turns on and version history protects you.',
        'Name it clearly, what and when: “Line Output Report – Nov 2026”, not “Document1”.',
      ],
      table: {
        head: ['Type', 'Use it for'],
        rows: [
          ['.docx', 'Standard Word document: keep editing it'],
          ['.pdf', 'Read-only copy for sending, printing, uploading'],
          ['.dotx', 'A template people start new documents from'],
          ['.doc', 'Old Word 97–2003 format: avoid for new files'],
        ],
      },
    },
    {
      title: 'Moving around',
      keys: [
        ['Ctrl + Home', 'Start of the document'],
        ['Ctrl + End', 'End of the document'],
        ['Ctrl + Left / Ctrl + Right', 'One word left / right'],
        ['Home / End', 'Start / end of the line'],
        ['Shift + Right', 'Select as you move (any arrow)'],
        ['Ctrl + A', 'Select everything'],
      ],
    },
    {
      title: 'Selecting with the mouse',
      body: ['You select, then you format. These are the fastest ways to select:'],
      table: {
        head: ['Do this', 'To select'],
        rows: [
          ['Double-click a word', 'The word'],
          ['Click in the left margin', 'The line'],
          ['Ctrl + click in a sentence', 'The sentence'],
          ['Triple-click', 'The paragraph'],
          ['Click, then Shift + click', 'Everything between'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'save',
      title: 'Save to OneDrive with a clear name',
      steps: [
        'Open **File › Save As** (or click AutoSave at the top left).',
        'Name the file `Line Output Report – Nov 2026` and save it to **OneDrive**.',
        'Check the title bar: the name, “Saved to OneDrive” and **AutoSave On**.',
      ],
      hints: ['AutoSave can only be turned on for a file in OneDrive: Word opens Save As if you click it first.', 'The name should say what (output report) and when (Nov or 2026).'],
      success: 'AutoSave is on: every change is saved, and version history keeps earlier versions.',
      check: ({ doc }) => {
        if (!doc.cloud) return { pass: false, msg: 'Save the file to OneDrive (File › Save As › OneDrive).' };
        if (!doc.autosave) return { pass: false, msg: 'Turn AutoSave on (top left).' };
        if (/^document\d*$/i.test(doc.name.trim())) return { pass: false, msg: 'Give the file a clear name instead of Document1.' };
        if (!/output/i.test(doc.name) || !/report/i.test(doc.name) || !/(nov|2026)/i.test(doc.name)) return { pass: false, msg: 'Name it so it says what and when: Line Output Report – Nov 2026.' };
        return { pass: true };
      },
    },
    {
      id: 'search',
      title: 'Find a command with Search',
      steps: ['Click the **Search** box at the top (or press [[Alt + Q]]).', 'Type `word count` and pick **Word Count** from the list.', 'Read the numbers, then close the dialog.'],
      hints: ['The Search box is in the title bar, to the right of the file name.', 'You can also click the word count on the status bar: try both.'],
      success: 'Search is the quickest way to any command you can’t find.',
      check: (ctx) => {
        if (!ran(ctx, 'search', (d) => d === 'Word Count')) return { pass: false, msg: 'Use the Search box: type word count and pick Word Count.' };
        return { pass: true };
      },
    },
    {
      id: 'jump',
      title: 'Jump to the end and back',
      steps: ['Click anywhere in the document.', 'Press [[Ctrl + End]] to jump to the end.', 'Press [[Ctrl + Home]] to jump back to the start.'],
      hints: ['Click inside the page first so the keys go to the document.', 'Press End first, then Home.'],
      success: 'Ctrl + Home and Ctrl + End work in every long document, and in Excel too.',
      check: ({ log }) => {
        const end = log.findIndex((e) => e.type === 'key' && e.combo === 'Ctrl+End');
        if (end < 0) return { pass: false, msg: 'Press Ctrl + End in the document first.' };
        if (!log.slice(end + 1).some((e) => e.type === 'key' && e.combo === 'Ctrl+Home')) return { pass: false, msg: 'Now press Ctrl + Home to go back to the start.' };
        return { pass: true };
      },
    },
    {
      id: 'select',
      title: 'Select a word, a line, a sentence and a paragraph',
      steps: [
        '**Double-click** any word.',
        '**Click in the left margin** next to a line (the pointer turns to an arrow).',
        'Hold **Ctrl** and click inside a sentence.',
        '**Triple-click** inside a paragraph.',
      ],
      hints: ['The left margin is the white space to the left of the text, inside the page.', 'Ctrl + click selects the whole sentence, up to the full stop.'],
      success: 'Select, then format: these four make it fast.',
      check: ({ log }) => {
        const kinds = new Set(log.flatMap((e) => (e.type === 'select' ? [e.kind] : [])));
        const missing = (
          [
            ['word', 'double-click a word'],
            ['line', 'click in the left margin'],
            ['sentence', 'Ctrl + click a sentence'],
            ['paragraph', 'triple-click a paragraph'],
          ] as const
        ).filter(([k]) => !kinds.has(k));
        if (missing.length) return { pass: false, msg: `Still to do: ${missing[0][1]}.` };
        return { pass: true };
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: files and saving',
      steps: ['Answer the three questions.'],
      hints: ['A PDF is for reading; a .docx is for editing.'],
      success: 'Keep the .docx in OneDrive for editing, and send PDFs to people who only read.',
      quiz: FILES,
      check: ({ answers }) => quizCheck('quiz', FILES, answers),
    },
  ],
  build: () => newDoc([T(TITLE), B('Prepared for the weekly production meeting.'), ...finishedBody({ table: true })]),
};

export default word1;
