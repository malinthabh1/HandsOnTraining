import { buildApp, checkCol, checkConnected, checkListCols, checkNoPerson, fail, LIST, ok } from './paData';
import { quizCheck, type PaModule, type QuizQuestion } from './types';

const DELEGATION: QuizQuestion[] = [
  {
    q: 'GembaFindings has 2,140 items. A formula that can’t be delegated looks at how many, by default?',
    options: ['All 2,140', 'The first 500', 'The newest 500'],
    answer: 1,
    why: 'Power Apps brings back the first 500 items (2,000 at most, in Settings) and works on those. The newest findings are at the end, so they’re missed.',
  },
  {
    q: 'Which filter can SharePoint run for you (delegable)?',
    options: ['Filter(GembaFindings, Status = "Open" And StartsWith(Area, "Se"))', 'Search(GembaFindings, "cable", "Title")', 'Filter(GembaFindings, "cable" in Title)'],
    answer: 0,
    why: '=, <, >, And, Or and StartsWith are delegable to SharePoint. Search and in are not, so they only see the first 500 items.',
  },
  {
    q: 'How does Studio show a delegation problem?',
    options: ['The app won’t save', 'A yellow warning triangle and a blue underline in the formula', 'A red error and the app stops'],
    answer: 1,
    why: 'Delegation is a warning, not an error: the app runs, but quietly misses data. Treat every warning as a bug.',
  },
];

const pa2: PaModule = {
  id: 'c2',
  num: 2,
  app: 'pa',
  course: 'pa',
  title: 'Data',
  tagline: 'A SharePoint list for the app, connecting it, and delegation',
  minutes: 18,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Why a SharePoint list',
      body: [
        'A **SharePoint list** is a table on a team site: free with Microsoft 365, shared, with permissions, version history and no file to lock.',
        'Excel files are fine for a test, but break when several people write at once. Dataverse is powerful but premium.',
      ],
    },
    {
      title: 'Columns for the Gemba app',
      table: {
        head: ['Column', 'Type', 'Why'],
        rows: [
          ['Title', 'Single line of text', 'What was found (the list’s built-in column)'],
          ['Area', 'Single line of text', 'Cutting, Sewing, Finishing…'],
          ['Severity', 'Number', '1 (minor) to 5 (stop the line)'],
          ['AuditDate', 'Date and time', 'When it was found'],
          ['Owner', 'Single line of text', 'Who fixes it'],
          ['DueDate', 'Date and time', 'When it must be fixed'],
          ['Status', 'Single line of text', 'Open, In progress, Closed'],
        ],
      },
      tip: 'Keep to Text, Number and Date. Choice, Person and Lookup columns are harder to filter, sort and delegate: keep the choices in the app instead.',
    },
    {
      title: 'Names: no spaces',
      body: [
        'Every column has a **display name** and an **internal name**. Formulas use the internal name, set when the column is created, and it **never changes**.',
        'A column created as “Due Date” gets the internal name `Due_x0020_Date`. Create it as `DueDate`; rename the display name later if you like.',
      ],
    },
    {
      title: 'Connect the app',
      body: [
        'In Studio: **Data** pane › **Add data** › **SharePoint** › the site › tick the list › **Connect**.',
        'Changed the list’s columns? The app doesn’t see the change until you **refresh**: Data pane › the list › **…** › **Refresh**.',
        'Other useful standard connectors: **Office 365 Users** (names and photos) and **Office 365 Outlook** (send an email).',
      ],
    },
    {
      title: 'Delegation',
      body: [
        'With a big list, Power Apps asks SharePoint to filter and sort, and gets back only the rows it needs. That’s **delegation**.',
        'If SharePoint can’t run part of a formula, Power Apps brings back only the **first 500 items** (2,000 at most) and works on those. With 2,140 findings, the newest are missed, with no error.',
        'Delegable to SharePoint: `Filter` with `=` `<` `>` `And` `Or`, `StartsWith`, `Sort` and `SortByColumns` on a column, `LookUp`. Not delegable: `Search`, `in`, `CountRows` and `Sum` on the list.',
      ],
      tip: 'A yellow triangle and a blue underline mean a delegation warning. It’s a bug waiting for the list to grow: fix the formula.',
    },
  ],
  tasks: [
    {
      id: 'person',
      title: 'Delete the Person column',
      steps: ['The SharePoint site is open: the GembaFindings list is half set up.', 'Click the **Assigned To** column header › **Column settings › Edit** › **Delete**.'],
      hints: ['Person columns are hard to filter and delegate.', 'An Owner text column replaces it in the next task.'],
      success: 'Simple column types keep the app simple and fast.',
      check: ({ app }) => checkNoPerson(app),
    },
    {
      id: 'owner',
      title: 'Add an Owner column',
      steps: ['Click **Add column** › **Single line of text**.', 'Name it `Owner` and click **Save**.'],
      hints: ['Single line of text is SharePoint’s Text type.'],
      success: 'Owner says who fixes each finding.',
      check: ({ app }) => checkCol(app, 'Owner', 'text'),
    },
    {
      id: 'due',
      title: 'Add a DueDate column, with no space',
      steps: ['**Add column** › **Date and time**.', 'Name it `DueDate`, all one word, and **Save**.'],
      hints: ['A space in the name becomes _x0020_ in the internal name, forever.', 'If you made Due Date by mistake, delete it and add DueDate.'],
      success: 'DueDate’s internal name is DueDate: easy to use in formulas.',
      check: ({ app }) => checkCol(app, 'DueDate', 'date'),
    },
    {
      id: 'status',
      title: 'Add a Status column as text',
      steps: ['**Add column** › **Single line of text** (not Choice).', 'Name it `Status` and **Save**.'],
      hints: ['The app gives the choices (Open, In progress, Closed) with a drop-down.'],
      success: 'Text keeps filtering and delegation simple. The app controls the values.',
      check: ({ app }) => checkListCols(app),
    },
    {
      id: 'connect',
      title: 'Connect the app to the list',
      steps: ['Click **Back to Power Apps Studio**.', 'Click **Add data** › **SharePoint** › **Gemba Walk** › tick **GembaFindings** › **Connect**.'],
      hints: ['Add data is on the command bar, and in the Data pane.', 'The Data pane lists the app’s data sources.'],
      success: 'The app can now read and write GembaFindings.',
      check: ({ app }) => {
        if (!app.data.some((d) => d.name === LIST)) return fail('Connect the list: Data pane › Add data › SharePoint › Gemba Walk › GembaFindings.');
        return ok;
      },
    },
    {
      id: 'refresh',
      title: 'Add a column, then refresh the data source',
      steps: ['Open the SharePoint site (**SharePoint ↗**) and add a **Single line of text** column named `Line`.', 'Back in Studio, open the **Data** pane › **GembaFindings** › **…** › **Refresh**.'],
      hints: ['The app keeps the columns it saw when it connected, until you refresh.', 'Expand GembaFindings in the Data pane to see the columns the app knows.'],
      success: 'Refresh after every column change, or formulas won’t find the new column.',
      check: ({ app }) => {
        const r = checkCol(app, 'Line', 'text');
        if (!r.pass) return r;
        if (!app.data.some((d) => d.name === LIST)) return fail('Connect the list first: Add data › SharePoint › GembaFindings.');
        return checkConnected(app);
      },
    },
    {
      id: 'delegation',
      title: 'Quick check: delegation',
      steps: ['Answer the three questions.'],
      hints: ['The newest findings are at the end of the list.'],
      success: 'Write delegable formulas from the start, and the app keeps working as the list grows.',
      quiz: DELEGATION,
      check: ({ answers }) => quizCheck('delegation', DELEGATION, answers),
    },
  ],
  build: () => buildApp('list'),
};

export default pa2;
