import { hostOf, SAFETY_PDF, WEATHER } from '../pc/sites';
import { at, basePc, fail, INTRANET, ok, ran } from './pcData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const SAFE: QuizQuestion[] = [
  {
    q: 'In search results, what does a small “Ad” label mean?',
    options: ['Microsoft recommends the site', 'Someone paid to put it at the top', 'It’s the official site'],
    answer: 1,
    why: 'Ads are paid for. They’re often fine, but fake download sites buy ads too: prefer the official site in the results below.',
  },
  {
    q: 'Which address really belongs to Microsoft?',
    options: ['microsoft-login.account-verify.co', 'login.microsoftonline.com', 'microsoft.com.secure-login.net'],
    answer: 1,
    why: 'Read the domain just before the first single /. microsoftonline.com is Microsoft’s; the others only contain the word.',
  },
  {
    q: 'What does InPrivate do?',
    options: ['Hides what you do from IT and websites', 'Doesn’t keep history, cookies or form data on this computer after you close it', 'Blocks viruses'],
    answer: 1,
    why: 'InPrivate only forgets on this computer. Your workplace and the sites you visit can still see what you do.',
  },
];

const pc4: PcModule = {
  id: 'd4',
  num: 4,
  app: 'pc',
  course: 'pc',
  title: 'Browsing the web',
  tagline: 'Addresses and search, tabs, favourites, downloads, PDFs, InPrivate and privacy',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Addresses and search',
      body: [
        'Type a web **address** (like `intranet.factory.example`) in Edge’s address bar and press Enter to go straight there. Type anything else and Edge **searches** for it.',
        'In search results, results marked **Ad** were paid for. For downloads, prefer the official site (the maker’s, or your intranet).',
        'The padlock means the connection is private. It doesn’t prove the site is honest: always read the address.',
      ],
      tip: 'Click the address bar (or press Ctrl + L) to select the whole address, then type over it.',
    },
    {
      title: 'Tabs',
      body: [
        'Each **tab** is a page. **+** or [[Ctrl + T]] opens a new tab; × or [[Ctrl + W]] closes one.',
        'Closed one by mistake? [[Ctrl + Shift + T]] brings it back. [[Ctrl + Tab]] goes to the next tab.',
      ],
      tip: 'Chrome and the browser you’re reading this in keep some of these keys for themselves. Use the on-screen keyboard: Ctrl, then T.',
    },
    {
      title: 'Favourites, downloads and PDFs',
      body: [
        '☆ in the address bar (or [[Ctrl + D]]) saves a **favourite**. Show the **favourites bar** under the address bar with [[Ctrl + Shift + B]].',
        'Downloads go to the **Downloads** folder. ↓ (or [[Ctrl + J]]) lists them: **Open file**, or **Show in folder** to find it in File Explorer.',
        '[[Ctrl + P]] prints a page, or saves it as a PDF: choose **Save as PDF** as the printer.',
      ],
    },
    {
      title: 'InPrivate and privacy',
      body: [
        '**InPrivate** ([[Ctrl + Shift + N]]) forgets history and cookies when you close it. Good on a shared computer; it doesn’t hide you from your workplace.',
        '**Clear browsing data** ([[Ctrl + Shift + Delete]]) removes history, cookies and cached files.',
        '**Cookies** let sites remember you. On cookie banners, **Necessary only** shares the least.',
      ],
      keys: [
        ['Ctrl + T / W', 'New tab, close tab'],
        ['Ctrl + Shift + T', 'Reopen a closed tab'],
        ['Ctrl + D', 'Add a favourite'],
        ['Ctrl + J', 'Downloads'],
        ['Ctrl + P', 'Print, or save as PDF'],
        ['Ctrl + F', 'Find on the page'],
        ['Ctrl + Shift + N', 'InPrivate window'],
      ],
    },
  ],
  tasks: [
    {
      id: 'address',
      title: 'Go to the intranet by its address',
      steps: ['Open **Microsoft Edge**.', 'Click the address bar, type `intranet.factory.example` and press [[Enter]].'],
      hints: ['Edge is on the taskbar.', 'No need to type https://: Edge adds it.'],
      success: 'An address takes you straight to the site, with no search in between.',
      check: ({ log }) => (ran(log, 'address', (u) => hostOf(u) === hostOf(INTRANET)) ? ok : fail('Type intranet.factory.example in Edge’s address bar and press Enter.')),
    },
    {
      id: 'search',
      title: 'Search, and pick the official result',
      steps: ['In the address bar, type `sewing machine manual` and press [[Enter]].', 'Open the maker’s own result, **StitchMaster support**, not the one marked **Ad**.'],
      hints: ['Read the address under each result title.', 'The ad promises everything free and wants you to install a downloader.'],
      success: 'The official site is the safe place for manuals and downloads.',
      check: ({ log }) => {
        if (!ran(log, 'search')) return fail('Search: type sewing machine manual in the address bar and press Enter.');
        if (ran(log, 'result', (d) => d.startsWith('organic|') && d.includes('stitchmaster'))) return ok;
        if (ran(log, 'result', (d) => d.startsWith('ad|'))) return fail('That was the ad. Go back (←) and open StitchMaster support instead.');
        return fail('Open the StitchMaster support result.');
      },
    },
    {
      id: 'tabs',
      title: 'Open a tab, close it and get it back',
      steps: ['Open a new tab: **+**, or Ctrl then T on the on-screen keyboard.', 'Close it: × on the tab, or [[Ctrl + W]].', 'Reopen it with [[Ctrl + Shift + T]].'],
      hints: ['On the on-screen keyboard click Ctrl, Shift, then T.', 'Or right-click a tab › Reopen closed tab.'],
      success: 'Ctrl + Shift + T rescues a tab you closed by mistake.',
      check: ({ log }) => {
        const n = at(log, 'newTab');
        if (n < 0) return fail('Open a new tab: + next to the tabs.');
        const c = at(log, 'closeTab', undefined, n);
        if (c < 0) return fail('Now close a tab: × on the tab, or Ctrl + W.');
        return at(log, 'reopenTab', undefined, c) >= 0 ? ok : fail('Now reopen it: Ctrl + Shift + T.');
      },
    },
    {
      id: 'fav',
      title: 'Save the intranet as a favourite',
      steps: ['Go to the intranet (`intranet.factory.example`).', 'Click ☆ in the address bar (or [[Ctrl + D]]), choose **Favourites bar** and click **Done**.', 'Show the favourites bar: [[Ctrl + Shift + B]], or ⭐ › Show favourites bar.'],
      hints: ['☆ is at the right end of the address bar.', 'The favourites bar appears under the address bar.'],
      success: 'One click to the pages you use every day.',
      check: ({ pc }) => {
        const f = pc.edge.favs.find((x) => hostOf(x.url) === hostOf(INTRANET));
        if (!f) return fail('Add the intranet to your favourites: go there and click ☆.');
        if (!f.bar) return fail('Put the favourite on the Favourites bar: click ★ and choose Favourites bar.');
        if (!pc.edge.favBar) return fail('Show the favourites bar: Ctrl + Shift + B.');
        return ok;
      },
    },
    {
      id: 'download',
      title: 'Download a PDF and find it',
      steps: ['On the intranet, open **Documents and manuals**.', `Click **${SAFETY_PDF.name}** to download it.`, 'In the downloads list, click **Show in folder**.'],
      hints: ['The downloads list opens by itself; ↓ (Ctrl + J) opens it again.', 'Show in folder opens File Explorer with the file selected.'],
      success: 'Downloads land in the Downloads folder. Show in folder takes you right to them.',
      check: ({ log, pc }) => {
        if (!pc.fs[`Downloads/${SAFETY_PDF.name}`]) return fail(`Download ${SAFETY_PDF.name} from the intranet’s Documents and manuals page.`);
        return ran(log, 'showInFolder') ? ok : fail('Now click Show in folder in Edge’s downloads list (Ctrl + J).');
      },
    },
    {
      id: 'pdf',
      title: 'Save a page as a PDF',
      steps: ['Open the intranet’s **Safety rules** page.', 'Press [[Ctrl + P]] (or ⋯ › Print).', 'Choose **Save as PDF**, click **Save**, keep **Documents**, and click **Save**.'],
      hints: ['Save as PDF is in the Printer list.', 'You choose the folder and the name before it saves.'],
      success: 'A PDF keeps the page as it is today, to read offline or send.',
      check: ({ log }) => (ran(log, 'savePdf', (d) => d.includes('/safety')) ? ok : fail('Save the Safety rules page as a PDF: Ctrl + P, then Save as PDF.')),
    },
    {
      id: 'inprivate',
      title: 'Open an InPrivate window',
      steps: ['Press [[Ctrl + Shift + N]] (or ⋯ › New InPrivate window).', 'Close the InPrivate window when you’ve looked at it.'],
      hints: ['On the on-screen keyboard: Ctrl, Shift, then N.', 'InPrivate windows are dark.'],
      success: 'When you close it, InPrivate forgets what you did on this computer.',
      check: ({ log }) => {
        const i = at(log, 'inprivate');
        if (i < 0) return fail('Open an InPrivate window: Ctrl + Shift + N.');
        return at(log, 'closeWindow', (d) => d === 'edge', i) >= 0 || at(log, 'closeTab', undefined, i) >= 0 ? ok : fail('Now close the InPrivate window.');
      },
    },
    {
      id: 'clear',
      title: 'Clear your history and cookies',
      steps: ['Press [[Ctrl + Shift + Delete]] (or ⋯ › Clear browsing data).', 'Tick **Browsing history** and **Cookies**, and click **Clear now**.'],
      hints: ['On the on-screen keyboard: Ctrl, Shift, then Delete.', 'Pick the time range at the top.'],
      success: 'Cleared. Do this before you leave a shared computer.',
      check: ({ pc }) => {
        if (!pc.edge.cleared.includes('history')) return fail('Clear your browsing history: Ctrl + Shift + Delete.');
        if (!pc.edge.cleared.includes('cookies')) return fail('Clear cookies too: tick Cookies and click Clear now.');
        return ok;
      },
    },
    {
      id: 'cookies',
      title: 'Answer a cookie banner',
      steps: ['Search for `weather` and open **Colombo weather today**.', 'On the cookie banner, choose **Necessary only**.'],
      hints: ['The banner is at the bottom of the page.', 'Necessary only shares the least about you.'],
      success: 'Necessary only: the site works, and shares less about you.',
      check: ({ pc }) => {
        const c = pc.edge.cookies[hostOf(WEATHER)];
        if (!c) return fail('Open the weather site and answer its cookie banner.');
        return c === 'necessary' ? ok : fail('You accepted all cookies. Clear cookies (Ctrl + Shift + Delete), open the weather site again and choose Necessary only.');
      },
    },
    {
      id: 'safe',
      title: 'Quick check: safe browsing',
      steps: ['Answer the three questions.'],
      hints: ['Read web addresses from the end of the domain backwards.'],
      success: 'Read addresses, skip the ads for downloads, and know what InPrivate does and doesn’t do.',
      quiz: SAFE,
      check: ({ answers }) => quizCheck('safe', SAFE, answers),
    },
  ],
  build: () => basePc(),
};

export default pc4;
