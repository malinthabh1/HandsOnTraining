import { buildDeck, checkSaved, SLIDE1_NOTE } from './pptData';
import { quizCheck, type PptModule, type QuizQuestion } from './types';
import { ranCmd, shows } from '../ppt/ctx';

const FILES: QuizQuestion[] = [
  {
    q: 'Your manager only needs to read the deck and print it. Which file do you send?',
    options: ['The .pptx', 'A .pdf', 'A .potx'],
    answer: 1,
    why: 'A PDF looks the same on every device and can’t be changed by accident. Keep the .pptx as your working file.',
  },
  {
    q: 'Which file type is a template people start new decks from?',
    options: ['.ppsx', '.potx', '.pptx'],
    answer: 1,
    why: '.potx is a PowerPoint template. The company template, if there is one, is the best start for any deck.',
  },
  {
    q: 'What does a .ppsx file do when someone opens it?',
    options: ['Opens straight into the Slide Show', 'Opens read-only in Reading view', 'Opens the notes only'],
    answer: 0,
    why: 'A .ppsx (PowerPoint Show) starts presenting as soon as it opens: handy for a screen in reception, not for editing.',
  },
];

const NOTE: QuizQuestion[] = [
  {
    q: 'Open the notes pane on slide 1. What does the note ask you to do?',
    options: ['Hand out the printed slides first', 'Keep it to ten minutes and leave time for questions', 'Start with the Plan for December'],
    answer: 1,
    why: `The note says: “${SLIDE1_NOTE}” The audience never sees the notes, only you do.`,
  },
];

const ppt1: PptModule = {
  id: 'p1',
  num: 1,
  app: 'ppt',
  course: 'ppt',
  title: 'Getting started',
  tagline: 'The PowerPoint window, saving to OneDrive, views and starting the show',
  minutes: 10,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The PowerPoint window',
      body: [
        '**AutoSave and the file name** sit at the top left. AutoSave is on whenever the file is in OneDrive or SharePoint.',
        'The **ribbon** works like Word’s, with three tabs that matter here: **Design**, **Transitions** and **Slide Show**.',
        'The **thumbnails** on the left show every slide in order. Drag them to reorder; right-click for more.',
        'The **notes pane** under the slide holds what you plan to say. The audience never sees it.',
        'Bottom right: the **views** and the **Slide Show** button, which starts presenting from the current slide.',
      ],
      tip: 'This practice works like PowerPoint for the web. Almost everything in the course also works in the desktop app.',
    },
    {
      title: 'Create, save and name',
      body: [
        '**File › New › Blank presentation**, or pick a theme or template.',
        'Save to **OneDrive** or SharePoint: AutoSave turns on and version history protects you.',
        'Name it clearly, what and when: “Line Performance – Nov 2026”, not “Presentation1”.',
      ],
      table: {
        head: ['Type', 'Use it for'],
        rows: [
          ['.pptx', 'Standard presentation: keep editing it'],
          ['.pdf', 'Read-only copy for sending, printing, uploading'],
          ['.potx', 'A template people start new decks from'],
          ['.ppsx', 'Opens straight into Slide Show'],
        ],
      },
    },
    {
      title: 'Views: build, organise, rehearse, present',
      table: {
        head: ['View', 'What it’s for'],
        rows: [
          ['Normal', 'Where you build slides: thumbnails, slide and notes'],
          ['Slide Sorter', 'All slides as tiles. Drag to reorder, spot gaps in the story'],
          ['Reading View', 'Click through the deck in a window: good for checking'],
          ['Slide Show', 'Full screen for the audience. Esc to stop'],
        ],
      },
      tip: 'Outline view and Presenter View are in the desktop app only.',
    },
    {
      title: 'Starting the show',
      keys: [
        ['F5', 'Start from the beginning (desktop)'],
        ['Shift + F5', 'Start from this slide (desktop)'],
        ['Esc', 'End the show'],
      ],
      body: ['In the browser F5 reloads the page, so start the show from the **Slide Show** tab instead.'],
    },
  ],
  tasks: [
    {
      id: 'save',
      title: 'Save to OneDrive with a clear name',
      steps: [
        'Open **File › Save As** (or click AutoSave at the top left).',
        'Name the file `Line Performance – Nov 2026` and save it to **OneDrive**.',
        'Check the title bar: the name, “Saved to OneDrive” and **AutoSave On**.',
      ],
      hints: ['AutoSave only works for a file in OneDrive: PowerPoint opens Save As if you click it first.', 'The name should say what (line performance) and when (Nov or 2026).'],
      success: 'AutoSave is on: every change is saved, and version history keeps earlier versions.',
      check: checkSaved,
    },
    {
      id: 'views',
      title: 'Try Slide Sorter and Reading View',
      steps: ['Open the **View** tab and click **Slide Sorter**.', 'Then click **Reading View**, and click through a slide or two.', 'Go back to **Normal** (View › Normal, or the status bar).'],
      hints: ['The view buttons are also on the status bar, at the bottom right.', 'Reading View has its own buttons at the bottom; Esc goes back.'],
      success: 'Slide Sorter for the story, Reading View for checking, Normal for building.',
      check: ({ log }) => {
        const v = log.flatMap((e) => (e.type === 'cmd' && e.name === 'view' ? [e.detail] : []));
        const s = v.indexOf('sorter');
        const r = v.indexOf('reading');
        if (s < 0) return { pass: false, msg: 'Switch to Slide Sorter (View tab).' };
        if (r < 0) return { pass: false, msg: 'Now try Reading View.' };
        if (!v.slice(Math.max(s, r) + 1).includes('normal')) return { pass: false, msg: 'Go back to Normal view.' };
        return { pass: true };
      },
    },
    {
      id: 'show',
      title: 'Start the Slide Show from the beginning',
      steps: ['Open the **Slide Show** tab and click **From Beginning**.', 'Move on a slide with the **Right arrow** or **Space**.', 'Press [[Esc]] to end the show.'],
      hints: ['In the browser, F5 would reload the page: use the Slide Show tab.', 'Esc ends the show and takes you back to where you were.'],
      success: 'From Beginning starts at slide 1; From Current Slide (Shift + F5 on desktop) starts where you are.',
      check: ({ log }) => {
        const all = shows(log);
        const fromStart = all.filter((s) => s[0]?.action === 'start' && s[0].detail === 'beginning');
        if (!fromStart.length) return { pass: false, msg: 'Start the show with Slide Show › From Beginning.' };
        if (!fromStart.some((s) => s.some((e) => e.action === 'end'))) return { pass: false, msg: 'Press Esc to end the show.' };
        return { pass: true };
      },
    },
    {
      id: 'notes',
      title: 'Read the speaker notes on slide 1',
      steps: ['Click slide 1 in the thumbnails.', 'Click **Notes** on the status bar (or View › Notes) to open the notes pane.', 'Read the note, then answer the question.'],
      hints: ['The notes pane opens under the slide.', 'The note is for the presenter: it’s never shown in the Slide Show.'],
      success: 'Notes hold what you plan to say, so the slide can stay short.',
      quiz: NOTE,
      check: (ctx) => {
        if (!ranCmd(ctx.log, 'notes', (d) => d === 'on')) return { pass: false, msg: 'Open the notes pane first: Notes on the status bar.' };
        return quizCheck('notes', NOTE, ctx.answers);
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: file types',
      steps: ['Answer the three questions.'],
      hints: ['A PDF is for reading; a .pptx is for editing.'],
      success: 'Keep the .pptx in OneDrive for editing, and send PDFs to people who only read.',
      quiz: FILES,
      check: ({ answers }) => quizCheck('quiz', FILES, answers),
    },
  ],
  build: () => buildDeck({}),
};

export default ppt1;
