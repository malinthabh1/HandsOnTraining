import { allGreen, baseName } from '../pc/model';
import { fail, MAILS, ok, PARCEL, PHISH, proPc, ran } from './pciData';
import { quizCheck, type PcModule, type QuizQuestion } from './types';

const SAFE: QuizQuestion[] = [
  {
    q: 'Why is a Windows Hello PIN safer than typing your password?',
    options: ['It’s longer', 'It works only on this device, so it’s useless to someone far away', 'IT can read it if you forget'],
    answer: 1,
    why: 'A stolen password works from anywhere. A Hello PIN is tied to this one device.',
  },
  {
    q: 'You get ten sign-in requests in a row on your phone. What does it mean?',
    options: ['The app is broken: approve one to stop it', 'Someone already has your password: deny them all and tell IT', 'It’s an update'],
    answer: 1,
    why: 'Attackers hope you’ll get tired and tap Yes. Deny every one, tell IT and change your password.',
  },
  {
    q: 'SmartScreen warns you about a download from a site you’ve never used. What do you do?',
    options: ['Choose Run anyway: it’s only a warning', 'Turn off SmartScreen for a moment', 'Don’t run it, and ask IT'],
    answer: 2,
    why: 'SmartScreen warns about files that hardly anyone has downloaded or that are known to be harmful. Don’t go past it.',
  },
  {
    q: 'Which address really belongs to Microsoft?',
    options: ['login.microsoftonline.com', 'rnicrosoft.com', 'micros0ft-support.com'],
    answer: 0,
    why: 'Read letter by letter: the second starts with r and n, not m, and the third has a zero for the o.',
  },
];

const di5: PcModule = {
  id: 'di5',
  num: 5,
  app: 'pc',
  course: 'pci',
  title: 'Security and privacy',
  tagline: 'Windows Hello, Windows Security and today’s phishing tricks',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Modern sign-in',
      body: [
        '**Windows Hello** signs you in with a PIN, your face or your fingerprint. It’s faster than a password, and safer: it works only on this device, so nobody can use it from somewhere else. Set it up on each new laptop in **Settings › Accounts › Sign-in options**.',
        '**Dynamic lock** locks the PC when your paired phone goes out of Bluetooth range. A short **screen timeout** does the same job in shared areas.',
        'Approve only the sign-in requests you started yourself. Deny and report the rest.',
      ],
    },
    {
      title: 'Windows Security',
      body: ['Open **Windows Security** and look for green ticks. If something shows an exclamation mark, click it to see why. IT may manage some of these for you.'],
      table: {
        head: ['Part', 'What it does'],
        rows: [
          ['Virus & threat protection', 'Works in the background. Quick scan checks the usual places'],
          ['SmartScreen', 'Warns about dangerous downloads and sites. Don’t go past it'],
          ['Firewall', 'Blocks network access nobody asked for. Leave it on'],
          ['Device encryption', 'Keeps the files on a lost laptop unreadable'],
        ],
      },
      tip: 'Not sure about a file? Right-click it and choose Scan with Microsoft Defender before you open it.',
    },
    {
      title: 'Today’s phishing tricks',
      table: {
        head: ['Trick', 'What it looks like', 'What to do'],
        rows: [
          ['QR code', 'A code in an email or on a poster to “re-verify” your account', 'Never scan a code to sign in. Go to the site yourself'],
          ['Many sign-in requests', 'One approval request after another', 'Deny them all and tell IT: someone has your password'],
          ['Shared file', '“A document was shared with you” from someone you don’t know', 'Check the sender. Open shared files from OneDrive'],
          ['Fake support', '“IT” calls or writes and wants a code or remote control', 'Stop, and contact IT the way you normally do'],
          ['Lookalike address', 'rnicrosoft.com: an r and an n in place of the m', 'Read the address letter by letter'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'mfa',
      title: 'Stop a flood of sign-in requests',
      steps: ['Your phone asks you to approve a sign-in you didn’t start, and more are waiting. Deny every one.', 'Then report it.'],
      hints: ['The phone is at the bottom right of the screen.', 'One Yes is enough for the attacker.'],
      success: 'None got through. IT resets your password, which the attacker clearly has.',
      check: ({ pc, log }) => {
        if (ran(log, 'mfa', (d) => d === 'approve')) return fail('You approved a sign-in that wasn’t you. Reset and deny every request.');
        if (pc.mfa?.state !== 'denied') return fail('Answer every request on the phone with No, it’s not me.');
        return pc.mfa.reported ? ok : fail('All denied. Now click Report on the phone.');
      },
    },
    {
      id: 'hello',
      title: 'Set up a safer sign-in',
      steps: ['Open **Settings › Accounts › Sign-in options**.', 'Set up **Fingerprint recognition**: touch the sensor three times.', 'Turn on **Dynamic lock**.', 'Click **Screen timeout** and choose **5 minutes** or less.'],
      hints: ['Click Set up, then the blue button until it’s done.', 'Never isn’t a good timeout in a shared office.'],
      success: 'A finger to get in, and the PC locks itself when you walk away.',
      check: ({ pc }) => {
        const p = pc.pro!;
        if (!p.hello) return fail('Set up Fingerprint recognition in Settings › Accounts › Sign-in options.');
        if (!p.dynamicLock) return fail('Turn on Dynamic lock in Sign-in options.');
        return p.screenOff > 0 && p.screenOff <= 5 ? ok : fail('Set the screen timeout to 5 minutes or less.');
      },
    },
    {
      id: 'ticks',
      title: 'Turn every tick green',
      steps: ['Open **Windows Security**.', 'Two tiles show an exclamation mark. Open each one and turn its protection back on.'],
      hints: ['Type security in Start to find the app.', 'Use Security at a glance, at the top, to go back.'],
      success: 'All green. That’s how it should look every time you open it.',
      check: ({ pc }) => {
        if (!pc.pro!.firewall) return fail('Turn on Microsoft Defender Firewall in Windows Security › Firewall & network protection.');
        if (!pc.pro!.smartscreen) return fail('Turn on SmartScreen in Windows Security › App & browser control.');
        return allGreen(pc) ? ok : fail('Turn on Real-time protection in Windows Security › Virus & threat protection.');
      },
    },
    {
      id: 'scan',
      title: 'Scan a file you don’t trust',
      steps: ['In **Downloads**, right-click **Parcel label** and choose **Scan with Microsoft Defender**.', 'It’s a threat. Click **Start actions** to remove it.'],
      hints: ['Don’t double-click it: scan first.', 'The menu item is at the bottom.'],
      success: 'Defender put it in quarantine, where it can’t run.',
      check: ({ pc, log }) => {
        if (!pc.fs[PARCEL] && !ran(log, 'threatRemoved')) return fail('You deleted the file yourself. Let Defender deal with it: reset the practice and scan it.');
        if (!ran(log, 'scan', (d) => d === PARCEL || d === 'quick' || d === 'Downloads')) return fail('In Downloads, right-click Parcel label and choose Scan with Microsoft Defender.');
        if (pc.fs[PARCEL]) return fail('The scan found a threat. Click Start actions in Windows Security.');
        return ran(log, 'threatRemoved', (d) => d.includes(baseName(PARCEL))) ? ok : fail('You deleted the file yourself. Let Defender deal with it: reset the practice and scan it.');
      },
    },
    {
      id: 'mail',
      title: 'Find the phishing in your inbox',
      steps: ['Open **Outlook**. Three of the five messages are phishing.', 'Open each message and check the sender’s address and where its link goes.', 'Report the three bad ones with **Report phishing**. Leave the real ones.'],
      hints: ['Colleagues write from @factory.example.', 'Look hard at the Microsoft Support address: is that an m?'],
      success: 'A QR code, a fake shared file and a lookalike address: all three caught.',
      check: ({ pc, log }) => {
        const m = pc.pro!.mail;
        const real = MAILS.filter((x) => !PHISH.includes(x.id)).map((x) => x.id);
        if (m.some((x) => real.includes(x.id) && x.state)) return fail('One of the messages you removed was real. Move all back to Inbox and check each sender’s address again.');
        if (ran(log, 'mailLink', (d) => PHISH.includes(d))) return fail('You opened a link in a phishing message. Reset the practice and report it without opening the link.');
        const n = m.filter((x) => PHISH.includes(x.id) && x.state === 'reported').length;
        if (n === PHISH.length) return ok;
        if (m.some((x) => x.state === 'deleted')) return fail('Report phishing messages, don’t only delete them: reporting protects everyone. Move all back to Inbox and use Report phishing.');
        return fail(`You’ve reported ${n} of the 3 phishing messages. Check the sender’s address in each message that’s left.`);
      },
    },
    {
      id: 'caller',
      title: 'Deal with a fake support call',
      steps: ['In **Teams**, open the chat from **IT Support (External)** and read it.', 'Don’t answer. Click **Block and report**.', 'Tell the real **IT Help Desk** what happened.'],
      hints: ['The name says IT, but look at the address under it.', 'A short message is enough: who wrote and what they wanted.'],
      success: 'You didn’t give them a word, and IT can warn everyone else.',
      check: ({ pc, log }) => {
        if (ran(log, 'callerReply')) return fail('You answered the stranger. Reset the practice, and this time block them without replying.');
        if (pc.pro!.caller !== 'blocked') return fail('In Teams, open the chat from IT Support (External) and click Block and report.');
        return (pc.teams.chats.it ?? []).some((m) => m.from === 'me' && m.text.trim().split(/\s+/).length >= 3) ? ok : fail('Now write a few words to the real IT Help Desk about what happened.');
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: security',
      steps: ['Answer the four questions.'],
      hints: ['Read the addresses in the last one letter by letter.'],
      success: 'Strong sign-in and a sharp eye: that’s most of security.',
      quiz: SAFE,
      check: ({ answers }) => quizCheck('quiz', SAFE, answers),
    },
  ],
  build: () => {
    const p = proPc({ firewall: false, smartscreen: false, mfaLeft: 3, mail: MAILS, caller: 'open' }, { mfa: { state: 'waiting', reported: false } });
    return { ...p, fs: { ...p.fs, [PARCEL]: { kind: 'file', modified: '2026-12-01T08:30:00', size: 1210, threat: 'Trojan:Win32/ParcelScam' } } };
  },
};

export default di5;
