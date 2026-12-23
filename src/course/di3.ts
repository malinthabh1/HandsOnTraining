import { newWin, type PcState } from '../pc/model';
import { ARTICLE, fileUrl, INTRANET, NEEDLES_DE, OUTPUT, TARGETS, WEATHER } from '../pc/sites';
import { edgeWins, fail, hasTabGroup, ok, OUTPUT_PDF, proPc, ran } from './pciData';
import { edgeWin } from './pcData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const EDGE: QuizQuestion[] = [
  {
    q: 'Why keep a work profile and a personal profile in Edge?',
    options: ['It makes pages load faster', 'Favourites, passwords and history stay separate', 'Personal pages can’t be opened at work'],
    answer: 1,
    why: 'Each profile has its own favourites, passwords, history and sign-ins, so work and home never mix.',
  },
  {
    q: 'You highlighted a PDF in Edge and closed the tab. Edge warned you, but you left without saving. What happened to the highlights?',
    options: ['They’re lost', 'Edge saved them by itself', 'They’re in the Downloads folder'],
    answer: 0,
    why: 'Highlights and comments are part of the PDF only after you save it: Ctrl + S.',
  },
  {
    q: 'You have 30 tabs open and need one of them. What’s quickest?',
    options: ['Click through them one by one', 'Close them all and start again', 'Ctrl + Shift + A and type part of its name'],
    answer: 2,
    why: 'Search tabs looks through the open tabs and the ones you closed recently.',
  },
];

const build = (): PcState => newWin(proPc(), 'edge', { ...edgeWin([INTRANET, OUTPUT, TARGETS, ARTICLE, NEEDLES_DE, fileUrl(OUTPUT_PDF)]), state: 'max', prev: { x: 60, y: 24, w: 1080, h: 600 } });
const allTabs = (pc: PcState) => edgeWins(pc).flatMap((w) => w.edge!.tabs);

const di3: PcModule = {
  id: 'di3',
  num: 3,
  app: 'pc',
  course: 'pci',
  title: 'Edge power user',
  tagline: 'Profiles, tab groups, split screen, PDF notes, Immersive Reader, Translate and capture',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Profiles and workspaces',
      body: [
        'A **profile** has its own favourites, passwords, history and sign-ins. Click the profile name at the top left to switch: the other profile opens in its own window. Use the work profile for company sites.',
        'A **workspace** is a saved set of tabs for one project, which you can open later or share with colleagues. Some organisations turn workspaces off.',
      ],
    },
    {
      title: 'Tame your tabs',
      table: {
        head: ['Tool', 'How', 'Good for'],
        rows: [
          ['Vertical tabs', 'Tab actions ▾ at the top left', 'Reading full titles when many tabs are open'],
          ['Tab groups', 'Right-click a tab › Add tab to new group', 'One name and colour for one job'],
          ['Pin a tab', 'Right-click › Pin tab', 'Sites you keep open all day'],
          ['Search tabs', 'Ctrl + Shift + A', 'Finding an open or just closed tab'],
          ['Split screen', 'The ◫ button', 'Two pages side by side in one tab'],
          ['Sleeping tabs', 'Automatic', 'Saving memory: click a tab to wake it'],
        ],
      },
    },
    {
      title: 'PDFs in Edge',
      body: [
        'Edge does more than show PDFs. **Highlight** a line, **Add comment**, draw, fill in forms, or listen with **Read aloud**.',
        'Save with [[Ctrl + S]], or your notes are lost. To change the text of a PDF itself, open it in Word, which turns it into a document.',
      ],
    },
    {
      title: 'Read, translate and capture',
      keys: [
        ['F9', 'Immersive Reader: no adverts or menus, larger text'],
        ['Ctrl + Shift + U', 'Read aloud'],
        ['Ctrl + Shift + S', 'Web capture: an area, or the full page'],
        ['Ctrl + F', 'Find on page: Enter goes to the next match'],
      ],
      body: ['Edge offers to **Translate** a page in another language. To send a page to your phone, right-click it and choose **Create QR code for this page**.'],
      tip: 'Your own browser may catch some of these keys first. The on-screen keyboard always works here.',
    },
  ],
  tasks: [
    {
      id: 'profile',
      title: 'Use your personal profile for personal pages',
      steps: ['Click **SS Work** at the top left of Edge and choose **Personal**. A second window opens.', 'Open **Weather** there.', 'Close the personal window and go back to work.'],
      hints: ['Weather is one of the tiles on the new tab page.', 'The personal window has an orange profile button.'],
      success: 'The weather site never touched your work history.',
      check: ({ pc, log }) => {
        if (!ran(log, 'visit', (d) => d === `personal:${WEATHER}`)) return ran(log, 'profile', (d) => d === 'personal') ? fail('Open Weather in the Personal window: it’s on the new tab page.') : fail('Click the profile button at the top left of Edge and choose Personal.');
        return pc.wins.some((w) => w.edge?.personal) ? fail('Now close the Personal window.') : ok;
      },
    },
    {
      id: 'tabs',
      title: 'Turn on vertical tabs and pin the intranet',
      steps: ['Click **▾** (Tab actions) at the top left and choose **Turn on vertical tabs**.', 'Right-click the **Factory intranet** tab and choose **Pin tab**.'],
      hints: ['Vertical tabs is also in the right-click menu of any tab.', 'A pinned tab moves to the top and has no ×.'],
      success: 'Full titles down the side, and the page you always need at the top.',
      check: ({ pc }) => {
        if (!edgeWins(pc).some((w) => w.edge!.vertical)) return fail('Turn on vertical tabs: Tab actions ▾ at the top left of Edge.');
        return allTabs(pc).some((t) => t.pinned && t.url.startsWith(INTRANET) && t.url !== OUTPUT && t.url !== TARGETS) ? ok : fail('Right-click the Factory intranet tab and choose Pin tab.');
      },
    },
    {
      id: 'group',
      title: 'Group the month-end tabs',
      steps: ['Right-click the **November output** tab, choose **Add tab to new group** and name the group `Month end`.', 'Right-click the **December targets** tab and choose **Add tab to group: Month end**.'],
      hints: ['Type the name and press Enter.', 'Click the group’s name to fold its tabs away, and again to show them.'],
      success: 'One label for the whole job. Fold it away when you’re busy with something else.',
      check: ({ pc }) => {
        const r = hasTabGroup(pc);
        if (!r.pass) return r;
        const both = edgeWins(pc).flatMap((w) => (w.edge!.groups ?? []).filter((g) => [OUTPUT, TARGETS].every((u) => w.edge!.tabs.some((t) => t.group === g.id && t.url === u))));
        if (!both.length) return fail('Put the November output and December targets tabs in the same group.');
        return both.some((g) => /month.?end/i.test(g.name)) ? ok : fail('Name the group Month end: right-click its label and choose Rename or recolour group.');
      },
    },
    {
      id: 'split',
      title: 'Compare two pages side by side',
      steps: ['Press [[Ctrl + Shift + A]], type `output` and press [[Enter]] to jump to the **November output** page.', 'Click **Split screen** (◫) in the toolbar.', 'Choose **December targets** for the other side.'],
      hints: ['Use the on-screen keyboard for Ctrl + Shift + A.', '◫ is to the right of the address bar.'],
      success: 'November on one side, December on the other: comparing is easy now.',
      check: ({ pc, log }) => {
        if (!ran(log, 'tabSearch', (d) => d === OUTPUT)) return fail('Press Ctrl + Shift + A on the on-screen keyboard, type output and press Enter.');
        const both = (a: string, b?: string) => (a === OUTPUT && b === TARGETS) || (a === TARGETS && b === OUTPUT);
        if (allTabs(pc).some((t) => both(t.url, t.split))) return ok;
        return allTabs(pc).some((t) => t.split) ? fail('Split screen is on, but with other pages. Put November output and December targets side by side.') : fail('Click Split screen (◫) in Edge’s toolbar and choose December targets.');
      },
    },
    {
      id: 'pdf',
      title: 'Mark up a PDF and save it',
      steps: ['Go to the **November line output.pdf** tab.', 'Click **Highlight**, then click the line about **Line 2**.', 'Click **Add comment**, click the same line, type `Confirm this figure` and press [[Enter]].', 'Save with [[Ctrl + S]].'],
      hints: ['Click a highlighted line again to take the highlight off.', 'The bar above the PDF says Not saved until you save.'],
      success: 'Highlighted, commented and saved in the file itself.',
      check: ({ pc }) => {
        const m = pc.fs[OUTPUT_PDF]?.marks ?? [];
        const draft = allTabs(pc).find((t) => t.marks)?.marks;
        const x = m.find((k) => k.line === 2);
        if (x?.hl && x.note) return ok;
        const d = draft?.find((k) => k.line === 2);
        if (d?.hl && d.note) return fail('Your notes aren’t saved yet. Press Ctrl + S.');
        if (!(d?.hl || x?.hl)) return fail('Click Highlight above the PDF, then click the line that starts with Line 2.');
        return fail('Click Add comment, click the Line 2 line, type a comment and press Enter.');
      },
    },
    {
      id: 'reader',
      title: 'Read an article without the clutter',
      steps: ['Go to the **Line balancing in five steps** tab.', 'Press [[F9]] for Immersive Reader.', 'Start **Read aloud** ([[Ctrl + Shift + U]]) and watch the page being read.'],
      hints: ['📖 in the toolbar opens Immersive Reader too.', 'This practice computer is silent: the paragraph being read is marked.'],
      success: 'No adverts, bigger text, and someone to read it to you.',
      check: ({ log }) => {
        if (!ran(log, 'reader', (d) => d === ARTICLE)) return fail('Open the Line balancing tab and press F9.');
        return ran(log, 'readAloud', (d) => d === ARTICLE) ? ok : fail('Now start Read aloud: Ctrl + Shift + U.');
      },
    },
    {
      id: 'translate',
      title: 'Translate a page',
      steps: ['Go to the **Nadelgrößen** tab, from a German needle maker.', 'Click **Translate to English**.'],
      hints: ['The bar at the top of the page says which language it’s in.', 'Show original brings the German back.'],
      success: 'Now you know: a new needle after eight hours of sewing.',
      check: ({ log }) => (ran(log, 'translate', (d) => d === NEEDLES_DE) ? ok : fail('Open the Nadelgrößen tab and click Translate to English.')),
    },
    {
      id: 'share',
      title: 'Capture a page and send it to a phone',
      steps: ['On the **Line balancing** page, press [[Ctrl + Shift + S]] and choose **Capture full page**.', 'Right-click the page and choose **Create QR code for this page**.'],
      hints: ['Leave Immersive Reader or not: both work.', 'Right-click the page itself, not its tab.'],
      success: 'A picture of the whole page to paste, and a code for the phone.',
      check: ({ log }) => {
        if (!ran(log, 'webCapture', (d) => d === `full|${ARTICLE}`)) return fail(ran(log, 'webCapture', (d) => d.startsWith('full|')) ? 'That was another page. Go to the Line balancing tab and capture it there.' : 'Press Ctrl + Shift + S and choose Capture full page.');
        return ran(log, 'qr', (d) => d === ARTICLE) ? ok : fail('On the Line balancing page, right-click the page and choose Create QR code for this page.');
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: Edge',
      steps: ['Answer the three questions.'],
      hints: ['Think about what you just did with profiles, PDFs and tabs.'],
      success: 'Your browser works for you now, not the other way round.',
      quiz: EDGE,
      check: ({ answers }) => quizCheck('quiz', EDGE, answers),
    },
  ],
  build,
};

export default di3;
