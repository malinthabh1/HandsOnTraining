import { APP_NAME, buildApp, checkSaved, fail, ok, ran, Try } from './paData';
import { quizCheck, type PaModule, type QuizQuestion } from './types';

const SORT: QuizQuestion[] = [
  {
    q: 'Look at BrowseGallery1’s Items formula. Which column sorts the findings?',
    options: ['AuditDate', 'Title', 'ID'],
    answer: 1,
    why: 'SortByColumns(…, "Title", …) sorts by Title. The generated app sorts A to Z, and the sort icon flips it with the SortDescending1 variable.',
  },
];

const LICENCES: QuizQuestion[] = [
  {
    q: 'Your app uses a SharePoint list and Office 365 Outlook. What licence do its users need?',
    options: ['Power Apps Premium for everyone', 'Nothing extra: Microsoft 365 includes standard connectors', 'Premium for the maker only'],
    answer: 1,
    why: 'SharePoint, Outlook and Office 365 Users are standard connectors, included with Microsoft 365.',
  },
  {
    q: 'You add one SQL Server table to that app. What changes?',
    options: ['Nothing', 'Only you need Premium', 'The whole app becomes premium: every user needs a Premium licence'],
    answer: 2,
    why: 'One premium connector (SQL, Dataverse…) makes the whole app premium, for everyone who uses it.',
  },
];

const PLAN: QuizQuestion[] = [
  {
    q: 'What comes first when you plan an app?',
    options: ['Pick a theme and colours', 'Who uses it, where, and the one task it does', 'Add every data source you might need'],
    answer: 1,
    why: 'Who, where and one task first; then the data; then the screens. A small app that does one job well gets used.',
  },
  {
    q: 'Which three screens does a simple data app need?',
    options: ['Browse, detail and edit', 'Home, settings and help', 'Login, browse and report'],
    answer: 0,
    why: 'Browse the list, see one item, add or edit one item. Sketch them on paper before you build.',
  },
];

const pa1: PaModule = {
  id: 'c1',
  num: 1,
  app: 'pa',
  course: 'pa',
  title: 'Getting started',
  tagline: 'Power Apps Studio, ways to start an app, licences and planning',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'What Power Apps is for',
      body: [
        'Power Apps builds **canvas apps**: small business apps that run in a browser, in Teams and on phones, without writing code. You design screens and write **Power Fx** formulas, like Excel formulas.',
        'Apps work with **data**: most often a **SharePoint list**, Excel in OneDrive, or Dataverse. The app shows the data, and adds and changes items.',
      ],
      tip: 'This course builds one app throughout: a Gemba walk app, where supervisors log findings on the floor and track them until they’re closed.',
    },
    {
      title: 'Power Apps Studio at a glance',
      body: [
        'The **command bar** at the top: Insert, Add data, New screen, Theme, Settings, App checker, Preview, Save, Publish and Share.',
        'The **formula bar** under it: pick a property on the left (Text, Items, OnSelect…) and type its formula.',
        'On the left, the **Tree view**: the app, its screens and every control. Also the **Insert**, **Data** and **Variables** panes.',
        'In the middle, the **canvas**: the screen you’re building. On the right, the **properties pane** of what’s selected.',
      ],
      keys: [
        ['F5', 'Preview: play the app'],
        ['Esc', 'Close the preview'],
        ['Alt + click', 'Use a control while you build (tap a button, pick a row)'],
        ['Ctrl + S', 'Save'],
      ],
    },
    {
      title: 'Ways to start an app',
      table: {
        head: ['Start from', 'You get', 'Good for'],
        rows: [
          ['Data (a SharePoint list)', 'Browse, detail and edit screens, ready to use', 'A working app in a minute, to learn from'],
          ['Blank canvas', 'One empty screen', 'Full control over the design'],
          ['Copilot', 'An app from a description', 'A quick first draft to check and fix'],
          ['Template', 'A finished sample app', 'Ideas and patterns'],
        ],
      },
      tip: 'Phone layout suits people walking the floor; tablet layout suits a desk or a wall screen. This app is a phone app.',
    },
    {
      title: 'Licences',
      body: [
        '**Standard connectors** (SharePoint, Excel in OneDrive, Office 365 Users, Outlook) are included with **Microsoft 365**.',
        '**Premium connectors** (SQL Server, Dataverse, many others) need **Power Apps Premium**. One premium connector makes the **whole app** premium, for **everyone** who uses it.',
      ],
    },
    {
      title: 'Plan before you build',
      body: [
        '**Who and where?** Supervisors on the floor, on a phone, with gloves on: big buttons, few words.',
        '**One task.** “Log a Gemba walk finding and follow it until it’s closed.”',
        '**What data?** Title, area, severity, audit date, owner, due date and status.',
        '**Which screens?** Browse the findings, see one, add or edit one. Sketch them first.',
      ],
    },
  ],
  tasks: [
    {
      id: 'tree',
      title: 'Find the gallery in the tree view',
      steps: ['This app was made from the GembaFindings list. In the **Tree view**, expand **BrowseScreen1**.', 'Click **BrowseGallery1** to select it.'],
      hints: ['The tree view is the first pane on the left.', 'Click the arrow next to a screen to see its controls.'],
      success: 'The tree view lists every screen and control. Selecting one shows its properties.',
      check: ({ log }) => (ran(log, 'select', (d) => d === 'BrowseGallery1') ? ok : fail('Select BrowseGallery1 in the tree view: expand BrowseScreen1 first.')),
    },
    {
      id: 'items',
      title: 'Read the gallery’s Items formula',
      steps: ['With **BrowseGallery1** selected, pick **Items** in the property box on the left of the formula bar.', 'Read the formula and answer the question.'],
      hints: ['Items is the gallery’s default property, so it’s probably showing already.', 'SortByColumns takes the table, then a column name in quotes.'],
      success: 'Items decides which rows a gallery shows: here, filtered by the search box and sorted by Title.',
      quiz: SORT,
      check: ({ log, answers }) => {
        if (!ran(log, 'select', (d) => d === 'BrowseGallery1')) return fail('Select BrowseGallery1 in the tree view first.');
        return quizCheck('items', SORT, answers);
      },
    },
    {
      id: 'preview',
      title: 'Play the app',
      steps: ['Press [[F5]] or click **Preview** (▶) on the command bar.', 'Tap a finding to open its details.', 'Press [[Esc]] to close the preview.'],
      hints: ['Tap a finding’s row in the gallery.', 'Esc, or the × in the corner, closes the preview.'],
      success: 'Preview runs the app as users will see it. Use it often while you build.',
      check: ({ log }) => {
        const i = log.findIndex((e) => e.name === 'preview');
        if (i < 0) return fail('Play the app: press F5, or Preview on the command bar.');
        const later = log.slice(i);
        if (!later.some((e) => e.name === 'previewNav' && e.detail === 'DetailScreen1')) return fail('In the preview, tap a finding to open DetailScreen1.');
        if (!later.some((e) => e.name === 'previewExit')) return fail('Press Esc to close the preview.');
        return ok;
      },
    },
    {
      id: 'header',
      title: 'Change the header text',
      steps: ['Select **LblAppName1**, the label at the top of BrowseScreen1.', 'Set its **Text** to `"Gemba findings"`: in the formula bar, or in the properties pane.'],
      hints: ['Click the label on the canvas, or in the tree view.', 'Text in a formula goes in double quotes.'],
      success: 'Every control’s look comes from properties, and every property is a formula.',
      check: ({ app }) => {
        const t = new Try(app);
        const v = t.val('LblAppName1', 'Text');
        if (v instanceof Error) return fail(`LblAppName1.Text has an error: ${v.message}`);
        return v === APP_NAME ? ok : fail(`Set LblAppName1’s Text to "${APP_NAME}". It shows “${v ?? ''}” now.`);
      },
    },
    {
      id: 'save',
      title: 'Save the app as Gemba findings',
      steps: ['Press [[Ctrl + S]] or click **Save**.', 'Name it `Gemba findings` and click **Save**.'],
      hints: ['The first save asks for a name.', 'If you saved with another name, change it in Settings and save again.'],
      success: 'Saved. Saving keeps a version only you can see; publishing comes later.',
      check: ({ app }) => checkSaved(app),
    },
    {
      id: 'licences',
      title: 'Quick check: licences',
      steps: ['Answer the two questions.'],
      hints: ['Standard connectors come with Microsoft 365; premium ones don’t.'],
      success: 'Keep to standard connectors where you can, so everyone can use the app.',
      quiz: LICENCES,
      check: ({ answers }) => quizCheck('licences', LICENCES, answers),
    },
    {
      id: 'plan',
      title: 'Quick check: plan the app',
      steps: ['Answer the two questions.'],
      hints: ['Think about the supervisor on the floor.'],
      success: 'Who, one task, the data, three screens: the plan for the rest of this course.',
      quiz: PLAN,
      check: ({ answers }) => quizCheck('plan', PLAN, answers),
    },
  ],
  build: () => buildApp('fromData'),
};

export default pa1;
