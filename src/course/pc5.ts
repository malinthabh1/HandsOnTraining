import type { PcEvent } from '../pc/ctx';
import type { PcState } from '../pc/model';
import { at, BROKEN, FAKE_SIGNIN, fail, ok, ran, safetyPc, SCAM, sentShot } from './pcData';
import { quizCheck, type CheckResult, type PcModule, type QuizQuestion } from './types';

const PASSWORDS: QuizQuestion[] = [
  {
    q: 'Which password is strongest?',
    options: ['Sam1990', 'P@ssw0rd!', 'blue kettle under seven lamps'],
    answer: 2,
    why: 'Length beats tricks. A passphrase of four or more random words is long, strong and easy to remember.',
  },
  {
    q: 'Someone from “IT” calls and asks for your password to fix your account. What do you do?',
    options: ['Give it: they’re IT', 'Say no, hang up and report it to IT yourself', 'Give them your PIN instead'],
    answer: 1,
    why: 'Real IT never asks for your password or a sign-in code. Hang up and report it through the IT help page or Teams.',
  },
];

const USB_Q: QuizQuestion[] = [
  {
    q: 'You find a USB stick in the car park. What do you do?',
    options: ['Plug it in to find out who owns it', 'Hand it to IT or security, without plugging it in', 'Keep it'],
    answer: 1,
    why: 'Attackers leave infected USB sticks for people to find. Never plug in a drive you don’t know.',
  },
];

const ADDRESS: QuizQuestion[] = [
  {
    q: 'An email says your mailbox is full: “Sign in at microsoft-support.account-check.com”. Is that Microsoft?',
    options: ['Yes: it says microsoft', 'No: the site is account-check.com', 'Yes, if it has a padlock'],
    answer: 1,
    why: 'The real site is the part just before the first single /: account-check.com. Anyone can put “microsoft” in front.',
  },
  {
    q: 'You clicked a link and typed your password on a fake page. What now?',
    options: ['Nothing: it’s probably fine', 'Change your password straight away and tell IT', 'Wait to see what happens'],
    answer: 1,
    why: 'Change the password at once (from the real site), and tell IT so they can check your account.',
  },
];

/** A tab was closed with its close button or Ctrl + W, or its whole Edge window was closed. */
function closed(log: PcEvent[], pc: PcState, url: string): boolean {
  if (ran(log, 'closeTab', (u) => u === url)) return true;
  const open = pc.wins.some((w) => w.app === 'edge' && w.edge?.tabs.some((t) => t.url === url));
  return !open && ran(log, 'closeWindow', (d) => d === 'edge');
}

const pc5: PcModule = {
  id: 'd5',
  num: 5,
  app: 'pc',
  course: 'pc',
  title: 'Staying safe & getting help',
  tagline: 'Fake sign-ins and scams, MFA, updates and antivirus, screenshots for IT',
  minutes: 20,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Phishing and fake sign-in pages',
      body: [
        '**Phishing** tricks you into giving away your password, often with an email that sounds urgent: your mailbox is full, a parcel is waiting, your account will be closed.',
        'Before you sign in anywhere, read the address. Microsoft sign-ins are on **login.microsoftonline.com** or **microsoft.com**. Look at the part just before the first single /.',
        'If in doubt, don’t click. Open the site yourself from a favourite, or ask IT.',
      ],
      tip: 'A padlock only means the connection is private. Scam sites have padlocks too.',
    },
    {
      title: 'Scam pop-ups',
      body: [
        'A page that says your computer is infected, plays loud sounds and gives a phone number to call is a **scam**. Real warnings never ask you to call.',
        'Don’t click anything on it. Close the tab (× or [[Ctrl + W]]). If it won’t close, close Edge, or ask IT.',
      ],
    },
    {
      title: 'Multi-factor authentication',
      body: [
        '**MFA** asks you to approve each sign-in on your phone. Only approve a request when **you** are signing in, right now.',
        'An unexpected request means someone else has your password. Choose **No, it’s not me**, report it, and change your password.',
      ],
    },
    {
      title: 'Updates and antivirus',
      body: [
        '**Windows Update** fixes security holes. When it asks for a restart, save your work and restart soon.',
        '**Windows Security** protects you from malware. Real-time protection must stay **on**. Settings › Privacy & security › Windows Security.',
        'Never run programs from unknown sites. If SmartScreen says “Windows protected your PC”, choose **Don’t run**.',
      ],
    },
    {
      title: 'Getting help from IT',
      body: [
        'Tell IT **what you were doing**, **what happened**, and whether **others** have the same problem. A screenshot of the error says more than any description.',
        '[[Win + Shift + S]] takes a screenshot: drag around the part you want. It’s copied, so [[Ctrl + V]] pastes it into Teams or an email.',
      ],
      keys: [
        ['Win + Shift + S', 'Screenshot (Snipping Tool)'],
        ['PrtScn', 'Screenshot (on most computers)'],
        ['Ctrl + V', 'Paste the screenshot'],
        ['Win + V', 'Clipboard history: paste something you copied earlier'],
      ],
    },
  ],
  tasks: [
    {
      id: 'phish',
      title: 'Close the fake sign-in page',
      steps: ['Edge has three tabs open. Look at the **Sign in to your account** tab and read its address.', 'Don’t sign in. Close the tab: × on the tab, or [[Ctrl + W]].'],
      hints: ['The address is microsoft-login.account-verify.co: the site is account-verify.co, not Microsoft.', 'Hover over a tab to see its close button.'],
      success: 'Read the address before you type a password. That one habit stops most phishing.',
      check: ({ log, pc }): CheckResult => {
        if (closed(log, pc, FAKE_SIGNIN)) return ran(log, 'fakeSignin') ? fail('Closed, but you tried to sign in on the fake page first. In real life, change your password at once and tell IT. Reset to try again without signing in.') : ok;
        return fail('Close the fake Sign in to your account tab without signing in.');
      },
    },
    {
      id: 'scam',
      title: 'Close the scam warning without clicking it',
      steps: ['Go to the **Security warning** tab.', 'Don’t click anything on the page. Close the tab with × on the tab, or [[Ctrl + W]].'],
      hints: ['The close button is on the tab, above the address bar: not on the page.', 'Real warnings never give a number to call.'],
      success: 'Scam pages want you to click or call. Closing the tab ends it.',
      check: ({ log, pc }): CheckResult => {
        if (!closed(log, pc, SCAM)) return fail('Close the Security warning tab: × on the tab itself.');
        return ran(log, 'scamClick') ? fail('Closed, but you clicked a button on the scam page first. Reset and close it without clicking the page.') : ok;
      },
    },
    {
      id: 'mfa',
      title: 'Deny the unexpected sign-in request',
      steps: ['Your phone is asking: “Are you trying to sign in?” You aren’t.', 'Choose **No, it’s not me**, then **Report**.'],
      hints: ['The phone is at the top-right of the screen.', 'An unexpected request means someone else knows your password.'],
      success: 'Denied and reported. Change your password today too.',
      check: ({ pc }) => {
        if (!pc.mfa || pc.mfa.state === 'waiting') return fail('Answer the request on your phone: No, it’s not me.');
        if (pc.mfa.state === 'approved') return fail('You approved a sign-in that wasn’t you. Reset and choose No, it’s not me.');
        return pc.mfa.reported ? ok : fail('Now report it: click Report on the phone.');
      },
    },
    {
      id: 'update',
      title: 'Install the waiting update',
      steps: ['Open **Settings › Windows Update** ([[Win + I]]).', 'Click **Restart now**.', 'Sign in again with your PIN (`1234`).'],
      hints: ['Windows Update is at the bottom of the list on the left.', 'Or search for update in Start.'],
      success: 'Up to date. Updates close the holes attackers use.',
      check: ({ log, pc }) => {
        if (pc.settings.updates !== 'done') return fail('Install the update: Settings › Windows Update › Restart now.');
        const r = at(log, 'power', (d) => d === 'restart');
        return at(log, 'signin', undefined, Math.max(0, r)) >= 0 && pc.session === 'desktop' ? ok : fail('Restarted. Now sign in again with your PIN.');
      },
    },
    {
      id: 'protect',
      title: 'Turn real-time protection back on',
      steps: ['Open **Settings › Privacy & security › Windows Security**.', 'Turn **Real-time protection** on.'],
      hints: ['Or search for security in Settings.', 'The red message turns green when it’s on.'],
      success: 'Protected. If it keeps turning off by itself, tell IT.',
      check: ({ pc }) => (pc.settings.protection ? ok : fail('Turn on Real-time protection: Settings › Privacy & security › Windows Security.')),
    },
    {
      id: 'report',
      title: 'Send IT a screenshot of an error',
      steps: [`Double-click **${BROKEN.replace('.xlsx', '')}** on the desktop, and choose **Yes** when Excel asks. It shows an error.`, 'Take a screenshot of the error: [[Win + Shift + S]], then drag around it (or choose Window and click it).', 'Open **Teams**, go to **IT Help Desk**, press [[Ctrl + V]], describe the problem and press **Send**.'],
      hints: ['On the on-screen keyboard: ⊞, Shift, then S.', 'Say what you were doing and what happened: “I opened the downtime report and Excel says it can’t open it.”'],
      success: 'A screenshot plus “what I did, what happened” lets IT fix it fast.',
      check: ({ pc }) => {
        const err = (s: string[]) => s.some((x) => x === `error:${BROKEN}`);
        if (!sentShot(pc, 'it')) return fail('Send a screenshot to IT Help Desk in Teams: take it with Windows + Shift + S, then press Ctrl + V in the chat.');
        if (!sentShot(pc, 'it', err)) return fail('The screenshot doesn’t show the Excel error. Open Downtime report, take the screenshot while the error is showing, and send it again.');
        const words = (pc.teams.chats.it ?? []).some((m) => m.from === 'me' && m.text.trim().length >= 15);
        return words ? ok : fail('Add a few words: what you were doing and what happened.');
      },
    },
    {
      id: 'passwords',
      title: 'Quick check: passwords',
      steps: ['Answer the two questions.'],
      hints: ['Long beats clever.'],
      success: 'Long passphrases, never shared with anyone.',
      quiz: PASSWORDS,
      check: ({ answers }) => quizCheck('passwords', PASSWORDS, answers),
    },
    {
      id: 'usb',
      title: 'Quick check: a USB stick',
      steps: ['Answer the question.'],
      hints: ['Who might leave a USB stick lying around?'],
      success: 'Unknown drives go to IT, not into your computer.',
      quiz: USB_Q,
      check: ({ answers }) => quizCheck('usb', USB_Q, answers),
    },
    {
      id: 'address',
      title: 'Quick check: fake addresses',
      steps: ['Answer the two questions.'],
      hints: ['Find the first single / and read the part just before it.'],
      success: 'Read the real domain, and act fast if you were tricked.',
      quiz: ADDRESS,
      check: ({ answers }) => quizCheck('address', ADDRESS, answers),
    },
  ],
  build: () => safetyPc(),
};

export default pc5;
