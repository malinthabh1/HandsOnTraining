import { all, buildPbix, checkDateTable, checkMarked, checkMonthSort, checkRel, checkSingleDirection, fail, MONTH_NO_DAX, ok, ran } from './pbiData';
import { quizCheck, type PbiModule, type QuizQuestion } from './types';

export const DATE_LINE = 'Date = ADDCOLUMNS(CALENDAR(DATE(2026,1,1), DATE(2027,12,31)), "Month", FORMAT([Date], "MMM yyyy"), "Week", WEEKNUM([Date], 2))';

const STAR: QuizQuestion[] = [
  {
    q: 'Which table is the fact table in this model?',
    options: ['Line', 'Output', 'Style'],
    answer: 1,
    why: 'Output has one row per line, style and day, with numbers to add up: pieces, target, available minutes.',
  },
  {
    q: 'A bar chart shows the same output for every line. What’s the most likely cause?',
    options: ['A missing or wrong relationship', 'The wrong theme', 'Too many pages'],
    answer: 0,
    why: 'If Line doesn’t filter Output, every bar gets the grand total. Check the relationships in Model view.',
  },
  {
    q: 'Why avoid one huge flat table with everything repeated on every row?',
    options: ['Power BI can’t load it', 'It’s slower and harder to work with', 'It can’t have measures'],
    answer: 1,
    why: 'A star schema (a fact table with dimension tables around it) is smaller, faster and easier to filter.',
  },
];

const pbi3: PbiModule = {
  id: 'b3',
  num: 3,
  app: 'pbi',
  course: 'pbi',
  title: 'The data model',
  tagline: 'Fact and dimension tables, relationships and a proper date table',
  minutes: 18,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Fact and dimension tables',
      body: [
        'A good model is shaped like a **star**. In the middle, a **fact table**: what happened, one row per event, with numbers to add up. Here: **Output**, one row per line, style and day.',
        'Around it, **dimension tables**: who, what, when, where. One row per line, per style, per date, with the descriptions you filter and group by: **Line**, **Style**, **Date**.',
      ],
    },
    {
      title: 'Relationships',
      body: [
        'Open **Model view** (the third icon on the left). Drag a key onto the matching key: `Line[LineID]` onto `Output[LineID]`.',
        'Check the **cardinality**: one-to-many (1 → *), one line, many output rows.',
        'Keep the **cross-filter direction Single**: filters flow from dimension to fact. Avoid **Both** unless you need it.',
      ],
      tip: 'If numbers look the same for every line, a relationship is usually missing or pointing the wrong way.',
    },
    {
      title: 'A proper date table',
      body: [
        '`Date = ADDCOLUMNS(CALENDAR(DATE(2026,1,1), DATE(2027,12,31)), "Month", FORMAT([Date], "MMM yyyy"), "Week", WEEKNUM([Date], 2))`',
        'Every day is present, even days with no production. Months sort and group correctly. Time intelligence (YTD, last year) needs it. One date filter works across every fact table.',
        '1. **Modeling › New table**, paste the formula. 2. **Table tools › Mark as date table**. 3. Relate `Date[Date]` to `Output[Date]`, one-to-many.',
      ],
    },
    {
      title: 'Sort months in order',
      body: [
        'Text months sort alphabetically: Apr, Aug, Dec… Add a number column and use **Column tools › Sort by column**.',
        `\`Month No = ${MONTH_NO_DAX}\` gives 202611 for Nov 2026.`,
      ],
    },
  ],
  tasks: [
    {
      id: 'model',
      title: 'Open Model view',
      steps: ['Click the **Model view** icon on the left (the third one).', 'Find the four tables. Only Line and Downtime are related so far.'],
      hints: ['Lines between the tables are relationships. 1 and * show the one and many sides.'],
      success: 'Model view shows every table and relationship.',
      check: ({ log }) => (ran(log, 'view', (d) => d === 'Model') ? ok : fail('Open Model view: the third icon on the left.')),
    },
    {
      id: 'line',
      title: 'Relate Line to Output',
      steps: ['In Model view, drag **LineID** in the **Line** table onto **LineID** in the **Output** table.', 'Check the line: **1** at Line, ***** at Output.'],
      hints: ['Drag the column name, not the table header.', 'Delete a wrong relationship: click it and press Delete.'],
      success: 'One line, many output rows. A slicer on Line now filters Output.',
      check: ({ pbix }) => checkRel(pbix, ['Line', 'LineID'], ['Output', 'LineID']),
    },
    {
      id: 'style',
      title: 'Relate Style to Output',
      steps: ['Drag **StyleID** in **Style** onto **StyleID** in **Output**.'],
      hints: ['Both StyleID columns are Whole numbers, so they can be related.'],
      success: 'Earned minutes need each row’s SAM: this relationship lets DAX fetch it.',
      check: ({ pbix }) => checkRel(pbix, ['Style', 'StyleID'], ['Output', 'StyleID']),
    },
    {
      id: 'single',
      title: 'Fix the Line–Downtime direction',
      steps: ['Double-click the line between **Line** and **Downtime**.', 'Set **Cross-filter direction** to **Single**, then **OK**.'],
      hints: ['The ⇄ arrows mean Both. A single arrow means Single.'],
      success: 'Filters now flow one way, from the dimension to the fact. Both can give odd results and slow the model.',
      check: ({ pbix }) =>
        all(
          () => checkRel(pbix, ['Line', 'Line'], ['Downtime', 'Line']),
          () => checkSingleDirection(pbix),
        ),
    },
    {
      id: 'date',
      title: 'Create the Date table',
      steps: ['Click **Modeling › New table**.', `In the formula bar, type \`${DATE_LINE}\` and press [[Enter]].`, 'The Date table appears in the Data pane.'],
      hints: ['Copy the formula exactly, with the commas and quotes.', 'An error under the formula bar says what is wrong. Esc cancels.'],
      success: 'One row per day of 2026 and 2027, with Month and Week columns.',
      check: ({ pbix }) => checkDateTable(pbix),
    },
    {
      id: 'mark',
      title: 'Mark it as a date table',
      steps: ['Select the **Date** table in the Data pane (or in Model view).', 'Click **Table tools › Mark as date table**, choose the **Date** column and **Save**.'],
      hints: ['Table tools appears when a table is selected in Table or Model view.'],
      success: 'Power BI now knows Date is the calendar: time intelligence will work.',
      check: ({ pbix }) => all(() => checkDateTable(pbix), () => checkMarked(pbix)),
    },
    {
      id: 'reldate',
      title: 'Relate Date to Output',
      steps: ['In Model view, drag **Date** in the **Date** table onto **Date** in **Output**.'],
      hints: ['Date[Date] is the one side: each day appears once in the date table.'],
      success: 'Every filter on Date (month, week) now filters Output.',
      check: ({ pbix }) => checkRel(pbix, ['Date', 'Date'], ['Output', 'Date']),
    },
    {
      id: 'sort',
      title: 'Sort months in order',
      steps: [
        'Select the **Date** table, then **Table tools › New column**.',
        `Type \`Month No = ${MONTH_NO_DAX}\` and press [[Enter]].`,
        'Click the **Month** column in the Data pane, then **Column tools › Sort by column › Month No**.',
      ],
      hints: ['New column adds the column to the selected table: select Date first.', 'Sort by column needs exactly one Month No per Month: here, it is.'],
      success: 'Months now sort Jan, Feb, Mar… in every visual and slicer.',
      check: ({ pbix }) => checkMonthSort(pbix),
    },
    {
      id: 'quiz',
      title: 'Quick check: the star schema',
      steps: ['Answer the three questions.'],
      hints: ['Facts are events with numbers; dimensions describe them.'],
      success: 'Star schema, one-to-many relationships and a marked date table.',
      quiz: STAR,
      check: ({ answers }) => quizCheck('quiz', STAR, answers),
    },
  ],
  build: () => buildPbix('clean'),
};

export default pbi3;
