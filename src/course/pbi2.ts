import { all, buildPbix, checkApplied, checkFiltered, checkPromoted, checkQueryName, checkRemoved, checkTypes, checkUnpivot, fail, ok, ran } from './pbiData';
import { quizCheck, type PbiModule, type QuizQuestion } from './types';

const GET: QuizQuestion[] = [
  {
    q: 'Every month the plant saves an export with the same layout in one SharePoint folder. Which connector loads them all as one table?',
    options: ['Excel workbook, once per file', 'SharePoint folder', 'Text/CSV'],
    answer: 1,
    why: 'The SharePoint folder connector combines every file with the same layout. Next month’s file is picked up on refresh.',
  },
  {
    q: 'When should you use DirectQuery instead of Import?',
    options: ['Always: it’s faster', 'For very large or near-real-time data', 'For Excel files'],
    answer: 1,
    why: 'Import copies the data into the model and is fast. Use DirectQuery only when you need it: very large or live data.',
  },
  {
    q: 'Where should the source files live?',
    options: ['On your desktop', 'In SharePoint or OneDrive', 'In the Downloads folder'],
    answer: 1,
    why: 'The published report can only refresh from a place the service can reach. Your laptop isn’t one.',
  },
];

const pbi2: PbiModule = {
  id: 'b2',
  num: 2,
  app: 'pbi',
  course: 'pbi',
  title: 'Get & transform data',
  tagline: 'Connect to the data and clean it once, properly, in Power Query',
  minutes: 18,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Get data',
      table: {
        head: ['Source', 'Tip'],
        rows: [
          ['Excel workbook', 'Pick the table, not the whole sheet. Keep the file in SharePoint.'],
          ['SharePoint folder', 'Combines all monthly files of the same layout into one table.'],
          ['SharePoint list', 'Data from Power Apps and Microsoft Lists.'],
          ['SQL Server / Azure SQL', 'Production and ERP data. Pick only the tables you need.'],
          ['CSV / text', 'System exports. Check the delimiter and data types.'],
        ],
      },
      body: ['**Import** copies the data into the model (fast). **DirectQuery** reads it live: only for very large or near-real-time data.'],
      tip: 'In this practice the four sources are already connected. Your job is to clean them.',
    },
    {
      title: 'The Power Query Editor',
      body: [
        '**Home › Transform data** opens it. Each table is a **query** on the left.',
        'Click a column header and choose a transformation: a step is added under **Applied Steps** on the right.',
        'Power Query replays the steps on every refresh, so you clean once and it stays clean. Click a step to see the data at that point; delete a step to undo it.',
        '**Close & Apply** loads the result into the model.',
      ],
    },
    {
      title: 'Common cleaning steps',
      table: {
        head: ['Step', 'When'],
        rows: [
          ['Remove columns', 'Keep only what the report needs. Smaller is faster.'],
          ['Use first row as headers', 'When the headers came in as data.'],
          ['Data type', 'Whole number, decimal, date, text: for every column.'],
          ['Filter rows', 'Remove totals, blanks and test rows from exports.'],
          ['Unpivot', 'Turn a column per week or month into rows.'],
          ['Merge / Append', 'Merge = lookup columns, like XLOOKUP. Append = stack tables.'],
        ],
      },
    },
    {
      title: 'Good habits',
      body: [
        'Clean in Power Query, not in the source file. Rename steps so others understand them.',
        'Remove columns and rows as early as possible. Give queries clear names: Output, Line, Date.',
        'Turn off **Enable load** for helper queries that only feed other queries.',
        'Avoid files on your desktop, a source layout that changes every month, merged cells and totals inside source tables.',
      ],
    },
  ],
  tasks: [
    {
      id: 'open',
      title: 'Open the Power Query Editor',
      steps: ['On the **Home** tab, click **Transform data**.', 'Look at the four queries on the left. Click **Sheet1**: the production export.'],
      hints: ['Transform data is in the Data group of the Home tab.'],
      success: 'Every query is a table you’ll load. Sheet1 is the messy one.',
      check: ({ log }) => (ran(log, 'pq') ? ok : fail('Click Home › Transform data.')),
    },
    {
      id: 'headers',
      title: 'Use the first row as headers',
      steps: ['Select the **Sheet1** query.', 'The headers came in as row 1 and the columns are Column1, Column2…', 'Click **Home › Use First Row as Headers**.'],
      hints: ['The button is in the Transform group of the Home tab, and on the Transform tab.'],
      success: 'Promoted Headers: the first row became the column names.',
      check: ({ pbix }) => checkPromoted(pbix),
    },
    {
      id: 'name',
      title: 'Name the query Output',
      steps: ['In **Query Settings** on the right, change **Name** from Sheet1 to `Output`.', 'Press [[Enter]].'],
      hints: ['The query’s name becomes the table’s name in the model.'],
      success: 'Clear names: the next person to open the file will thank you.',
      check: ({ pbix }) => checkQueryName(pbix),
    },
    {
      id: 'remove',
      title: 'Remove the Shift and Remarks columns',
      steps: ['Click the **Shift** header, then [[Ctrl]] + click **Remarks**.', 'Click **Home › Remove Columns**.'],
      hints: ['Ctrl + click selects more than one column.', 'Delete a wrong step with the bin icon in Applied Steps.'],
      success: 'Keep only what the report needs: a smaller model is a faster one.',
      check: ({ pbix }) => checkRemoved(pbix),
    },
    {
      id: 'filter',
      title: 'Filter out the Total row and the blank rows',
      steps: ['Click the filter arrow (▾) on the **LineID** header.', 'Untick **Total** and **(null)**, then click **OK**.'],
      hints: ['Scroll the preview to the end: a blank row and a Total row came with the export. There’s another blank row in the middle.', 'Remove Rows › Remove Blank Rows also works for the blanks.'],
      success: 'Totals in the data would double every sum. The model adds up the totals itself.',
      check: ({ pbix }) => checkFiltered(pbix),
    },
    {
      id: 'types',
      title: 'Set the data types',
      steps: [
        'Click the **ABC123** icon on the **Date** header and choose **Date**.',
        'Select **LineID**, **StyleID**, **Pieces**, **Target** and **Available min** ([[Ctrl]] + click), then **Data Type › Whole number**.',
      ],
      hints: ['Any (ABC123) means Power Query doesn’t know the type yet: sums and dates won’t work.', 'If cells show Error, the Total or blank rows are still there.'],
      success: 'Every column has the right type, so dates sort as dates and numbers add up.',
      check: ({ pbix }) => checkTypes(pbix),
    },
    {
      id: 'unpivot',
      title: 'Unpivot the Downtime table',
      steps: [
        'Click the **Downtime** query: one column per week.',
        'Select the **Line** column, then **Transform › Unpivot Columns › Unpivot Other Columns**.',
        'Double-click **Attribute** and rename it `Week`; rename **Value** to `Hours`.',
        'Set **Hours** to **Decimal number**.',
      ],
      hints: ['Unpivot Other Columns keeps the selected column and turns all the others into rows.', 'A column per week is easy to read but hard to filter and chart.'],
      success: 'A long table: one row per line and week. New weeks are rows, not new columns.',
      check: ({ pbix }) => checkUnpivot(pbix),
    },
    {
      id: 'apply',
      title: 'Close & Apply',
      steps: ['Click **Home › Close & Apply**.', 'Check the **Data** pane: Output, Line, Style and Downtime.'],
      hints: ['Close & Apply is the first button on the Home tab of Power Query.'],
      success: 'The cleaned tables are in the model. On every refresh Power Query repeats the same steps.',
      check: ({ pbix }) =>
        all(
          () => checkPromoted(pbix),
          () => checkQueryName(pbix),
          () => checkRemoved(pbix),
          () => checkFiltered(pbix),
          () => checkTypes(pbix),
          () => checkUnpivot(pbix),
          () => checkApplied(pbix),
        ),
    },
    {
      id: 'quiz',
      title: 'Quick check: getting data',
      steps: ['Answer the three questions.'],
      hints: ['Think about what happens when the report refreshes next month.'],
      success: 'Data in SharePoint, cleaned in Power Query, types set.',
      quiz: GET,
      check: ({ answers }) => quizCheck('quiz', GET, answers),
    },
  ],
  build: () => buildPbix('raw'),
};

export default pbi2;
