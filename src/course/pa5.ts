import { buildApp, checkClean, checkListAccess, checkPreviewSave, checkPublished, checkShared, checkTeams, GROUP, COOWNER } from './paData';
import { quizCheck, type PaModule, type QuizQuestion } from './types';

const SHIP: QuizQuestion[] = [
  {
    q: 'You saved a new version. Who sees it?',
    options: ['Everyone the app is shared with', 'Only you and co-owners, until you publish', 'Nobody until you share it again'],
    answer: 1,
    why: 'Save makes a version for makers. Publish makes it live for everyone.',
  },
  {
    q: 'Version 5 has a bug that’s live. What’s the quickest fix?',
    options: ['Delete the app', 'Publish the last good version again from version history', 'Ask everyone to stop using it'],
    answer: 1,
    why: 'See all versions › publish an older one: everyone gets it back next time they open the app.',
  },
  {
    q: 'You shared the app with Line supervisors but they can’t see any findings. Why?',
    options: ['They need Power Apps Premium', 'The list isn’t shared with them: give them access in SharePoint', 'They need to install an app'],
    answer: 1,
    why: 'Sharing the app doesn’t share its data. The same people need permission on the list (Edit, to add findings).',
  },
];

const pa5: PaModule = {
  id: 'c5',
  num: 5,
  app: 'pa',
  course: 'pa',
  title: 'Test, publish & share',
  tagline: 'Test the app, fix App checker issues, publish, share it and its data',
  minutes: 20,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Test it',
      body: [
        '**Preview** ([[F5]]) as you build. Then test on a **phone**, with a **real user** on the floor, and with **real volumes** (2,000+ items).',
        '**App checker** (the stethoscope) lists formula errors, delegation warnings (Performance) and accessibility issues. Clear them all before you publish.',
        '**Monitor** (Advanced tools) shows every call the app makes to its data and how long it takes.',
      ],
    },
    {
      title: 'Save and publish',
      table: {
        head: ['Action', 'What happens', 'Who sees it'],
        rows: [
          ['Save', 'A new version', 'You and co-owners'],
          ['Publish', 'That version goes live', 'Everyone the app is shared with'],
          ['Version history', 'See all versions, publish an older one', 'Rolls back for everyone'],
        ],
      },
    },
    {
      title: 'Share the app, and its data',
      body: [
        '**Share** the app with a **group** (such as Line supervisors), not person by person: people who join the group get the app.',
        'Pick **User** to use it, or **Co-owner** to edit it too. Add at least one co-owner, so the app doesn’t depend on you. Tick **Send an email invitation**.',
        'Sharing the app **doesn’t** share the list. In SharePoint, give the same group **Edit** permission on GembaFindings.',
      ],
      tip: 'The app and the list should always be shared with the same group.',
    },
    {
      title: 'Where people use it',
      body: [
        '**Teams**: Publish › Add to Teams puts the app in a channel tab. **Power Apps mobile** on phones, with the app pinned to the home screen.',
        'A **web link** or a **QR code** on the line board. Check the floor’s Wi-Fi first: the app needs a connection.',
      ],
    },
  ],
  tasks: [
    {
      id: 'test',
      title: 'Test the app: log a finding',
      steps: ['Press [[F5]].', 'Tap **+ New**, type a title such as `Oil on the floor at L03`, fill in the other fields and tap **Save**.', 'Press [[Esc]].'],
      hints: ['The Save button checks the title first.', 'Saving in Preview writes to the real list.'],
      success: 'The finding is in the list: the whole flow works.',
      check: ({ app, log }) => checkPreviewSave(app, log),
    },
    {
      id: 'checker',
      title: 'Clear App checker',
      steps: ['Open **App checker** (the stethoscope).', 'Fix each issue: click it to jump to the property.'],
      hints: ['lblCount counts the whole list: count galFindings.AllItems instead.', 'An icon needs an AccessibleLabel, such as "Back".'],
      success: 'No errors, no warnings, no accessibility issues.',
      check: ({ app, log }) => checkClean(app, log),
    },
    {
      id: 'publish',
      title: 'Save and publish',
      steps: ['Press [[Ctrl + S]].', '**Publish › Publish**, then **Publish this version**.'],
      hints: ['Publish is greyed out until the changes are saved.'],
      success: 'The new version is live for everyone.',
      check: ({ app }) => checkPublished(app),
    },
    {
      id: 'share',
      title: 'Share with the supervisors, and add a co-owner',
      steps: [`Click **Share** and add the **${GROUP}** group as a User.`, `Add **${COOWNER}** and tick **Co-owner**.`, 'Keep **Send an email invitation** ticked, and click **Share**.'],
      hints: ['Type part of a name to find people and groups.', 'Co-owners can edit and publish the app.'],
      success: 'Shared with a group, with a second owner: the app doesn’t depend on one person.',
      check: ({ app }) => checkShared(app),
    },
    {
      id: 'list',
      title: 'Give the supervisors access to the list',
      steps: ['Click **SharePoint ↗**, then **Settings › List permissions**.', `Under Grant permissions, enter **${GROUP}**, pick **Edit** and click **Share**.`],
      hints: ['Read lets people see findings but not add them.'],
      success: 'Same group on the app and the list: everyone can log findings.',
      check: ({ app }) => checkListAccess(app),
    },
    {
      id: 'teams',
      title: 'Add the app to Teams',
      steps: ['Back in Studio, **Publish › Add to Teams**.', 'Pick **Production › Gemba walks** and click **Add**.'],
      hints: ['Only a published app can go in Teams.'],
      success: 'The team finds the app where they already work.',
      check: ({ app }) => checkTeams(app),
    },
    {
      id: 'quiz',
      title: 'Quick check: publish and share',
      steps: ['Answer the three questions.'],
      hints: ['Save is for makers; Publish is for users.'],
      success: 'Tested, live and shared with the right people.',
      quiz: SHIP,
      check: ({ answers }) => quizCheck('quiz', SHIP, answers),
    },
  ],
  build: () => buildApp('built'),
};

export default pa5;
