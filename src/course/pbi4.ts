import { valueFilter } from '../pbi/dax';
import { serial } from '../pbi/model';
import { buildPbix, checkMeasure, EARNED, EFFICIENCY, L02, lineTotal, LINES, OUTPUT, TOTAL_OUTPUT, TOTAL_TARGET } from './pbiData';
import { quizCheck, type PbiModule, type QuizQuestion } from './types';

const NO_SLASH: [RegExp, string] = [/\]\s*\/\s*\[/, 'Use DIVIDE instead of /: it returns blank instead of an error when it divides by zero.'];
const L02_TARGET = LINES.find((l) => l.line === 'L02')!.target * 20;
const NOV = valueFilter('Date', 'Month', ['Nov 2026']);
const NOV20 = valueFilter('Date', 'Date', [serial(2026, 11, 20)]);
const YTD_NOV20 = OUTPUT.filter((r) => r[0] <= serial(2026, 11, 20)).reduce((a, r) => a + r[3], 0);

const KIND: QuizQuestion[] = [
  {
    q: 'You need efficiency by line, by week and for the whole month. Measure or calculated column?',
    options: ['Measure', 'Calculated column'],
    answer: 0,
    why: 'A measure is worked out for whatever the visual and filters show, so it’s right at every level.',
  },
  {
    q: 'You want to group weeks into “Early” and “Late” and use that as a slicer. Measure or calculated column?',
    options: ['Measure', 'Calculated column'],
    answer: 1,
    why: 'Something you slice or group by is a column: worked out row by row and stored. Power Query can often do it too.',
  },
  {
    q: 'Why DIVIDE([Total Output], [Total Target]) instead of [Total Output] / [Total Target]?',
    options: ['DIVIDE is faster to type', 'DIVIDE returns blank instead of an error when the target is zero', 'The / sign doesn’t work in DAX'],
    answer: 1,
    why: 'A line with no target would show an error with /. DIVIDE shows a blank.',
  },
];

const pbi4: PbiModule = {
  id: 'b4',
  num: 4,
  app: 'pbi',
  course: 'pbi',
  title: 'DAX basics',
  tagline: 'Measures, CALCULATE and time intelligence',
  minutes: 22,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Measures or calculated columns?',
      table: {
        head: ['Measure', 'Calculated column'],
        rows: [
          ['Use for almost everything', 'Only when you need it row by row'],
          ['Calculated when a visual needs it', 'Calculated once per row at refresh'],
          ['Responds to slicers and filters', 'Stored in the model: makes it bigger'],
          ['Totals, ratios, %, efficiency', 'To slice or group by, e.g. a band'],
        ],
      },
      body: ['`Total Output = SUM(Output[Pieces])` is a measure. Often a column is better made in Power Query.'],
    },
    {
      title: 'Your first measures',
      body: [
        '**Home › New measure**, type `Name = formula` in the formula bar, press [[Enter]].',
        '`Total Output = SUM(Output[Pieces])`, `Total Target = SUM(Output[Target])`',
        '`% of Target = DIVIDE([Total Output], [Total Target])`: **DIVIDE, not /**. Measures can reuse other measures.',
        '`Earned Minutes = SUMX(Output, Output[Pieces] * RELATED(Style[SAM]))`: **SUMX goes row by row**: pieces × the style’s SAM, then adds them up. RELATED fetches SAM through the relationship.',
        '`Efficiency = DIVIDE([Earned Minutes], SUM(Output[Available min]))`',
        '**Measure tools › Format**: whole number, percentage, decimals. Format once; it shows that way in every visual.',
      ],
    },
    {
      title: 'CALCULATE: change the filter',
      body: [
        'Every number in a visual is worked out under filters: this line, this week, the slicer. That is the **filter context**.',
        '**CALCULATE** changes the filters for one measure: `L02 Output = CALCULATE([Total Output], Line[Line] = "L02")` always shows L02.',
        '**ALL** removes a filter: `% of Plant Output = DIVIDE([Total Output], CALCULATE([Total Output], ALL(Line)))` divides each line by the plant total, so each line shows its share.',
      ],
      table: {
        head: ['Line', 'L01', 'L02', 'L03', 'L04', 'L05'],
        rows: [['% of Plant Output', '21.1%', '17.3%', '22.2%', '20.2%', '19.3%']],
      },
    },
    {
      title: 'Time intelligence',
      body: [
        '`Output MTD = TOTALMTD([Total Output], \'Date\'[Date])`',
        '`Output YTD = TOTALYTD([Total Output], \'Date\'[Date])`',
        '`Output LY = CALCULATE([Total Output], SAMEPERIODLASTYEAR(\'Date\'[Date]))`',
        'They need the marked date table, and always `\'Date\'[Date]`, never the fact table’s date. Check one number by hand against Excel the first time.',
      ],
    },
  ],
  tasks: [
    {
      id: 'total',
      title: 'Total Output and Total Target',
      steps: [
        'Select the **Output** table in the Data pane, then **Home › New measure**.',
        'Type `Total Output = SUM(Output[Pieces])` and press [[Enter]].',
        'Add another: `Total Target = SUM(Output[Target])`.',
      ],
      hints: ['The new measure goes in the selected table: a calculator icon marks it.', 'The text before = is the measure’s name.'],
      success: `${TOTAL_OUTPUT.toLocaleString('en-US')} pieces against a target of ${TOTAL_TARGET.toLocaleString('en-US')}.`,
      check: ({ pbix }) => {
        const a = checkMeasure(pbix, { name: 'Total Output', total: TOTAL_OUTPUT, under: [L02, lineTotal('L02')] });
        return a.pass ? checkMeasure(pbix, { name: 'Total Target', total: TOTAL_TARGET, under: [L02, L02_TARGET] }) : a;
      },
    },
    {
      id: 'pct',
      title: '% of Target, with DIVIDE',
      steps: ['New measure: `% of Target = DIVIDE([Total Output], [Total Target])`.', 'In **Measure tools**, set **Format** to **Percentage** and **Decimal places** to 1.'],
      hints: ['Measures in square brackets: [Total Output].', 'Measure tools appears when the measure is selected in the Data pane.'],
      success: '99.4% of target for the month.',
      check: ({ pbix }) => checkMeasure(pbix, { name: '% of Target', total: TOTAL_OUTPUT / TOTAL_TARGET, under: [L02, lineTotal('L02') / L02_TARGET], uses: ['DIVIDE'], avoid: NO_SLASH, format: 'percent' }),
    },
    {
      id: 'earned',
      title: 'Earned Minutes, with SUMX and RELATED',
      steps: ['New measure: `Earned Minutes = SUMX(Output, Output[Pieces] * RELATED(Style[SAM]))`.'],
      hints: ['RELATED only works if Style is related to Output: Module 3 did that.', 'SUMX multiplies on each row, then adds up the results.'],
      success: 'Each row’s pieces × its style’s SAM, added up.',
      check: ({ pbix }) => checkMeasure(pbix, { name: 'Earned Minutes', total: EARNED, uses: ['SUMX', 'RELATED'] }),
    },
    {
      id: 'eff',
      title: 'Efficiency',
      steps: ['New measure: `Efficiency = DIVIDE([Earned Minutes], SUM(Output[Available min]))`.', 'Format it as a **Percentage** with 1 decimal place.'],
      hints: ['Available min has a space in its name: the square brackets take care of it.'],
      success: '77.9% efficiency for the month.',
      check: ({ pbix }) => checkMeasure(pbix, { name: 'Efficiency', total: EFFICIENCY, uses: ['DIVIDE'], avoid: NO_SLASH, format: 'percent' }),
    },
    {
      id: 'share',
      title: '% of Plant Output, with CALCULATE and ALL',
      steps: ['New measure: `% of Plant Output = DIVIDE([Total Output], CALCULATE([Total Output], ALL(Line)))`.', 'Format it as a **Percentage** with 1 decimal place.', 'Optional: check it in a table visual with Line: L02 should show 17.3%.'],
      hints: ['ALL(Line) removes the filter on the line, so the bottom of the fraction is the whole plant.', 'For the whole month it shows 100%.'],
      success: 'Each line’s share of the plant: L03 22.2%, L02 17.3%.',
      check: ({ pbix }) => checkMeasure(pbix, { name: '% of Plant Output', total: 1, under: [L02, lineTotal('L02') / TOTAL_OUTPUT], uses: ['CALCULATE', 'ALL'], format: 'percent' }),
    },
    {
      id: 'ytd',
      title: 'Output YTD, with TOTALYTD',
      steps: ['New measure: `Output YTD = TOTALYTD([Total Output], \'Date\'[Date])`.', 'Optional: try it in a table with Date[Month]. On a card it shows (Blank): with no filter the last date is 31 Dec 2027, and nothing has been made in 2027 yet.'],
      hints: ['Use the Date table’s date column, in quotes because Date is also a function name.', 'Time intelligence works from the last date in the filter: always look at it by month or by date.'],
      success: 'Year to date, at every level: by week it adds up everything from 1 January.',
      check: ({ pbix }) => checkMeasure(pbix, { name: 'Output YTD', total: TOTAL_OUTPUT, scope: NOV, under: [NOV20, YTD_NOV20, '20 Nov 2026'], uses: ['TOTALYTD', "'Date'[Date]"] }),
    },
    {
      id: 'quiz',
      title: 'Quick check: measures and columns',
      steps: ['Answer the three questions.'],
      hints: ['Numbers you show are measures. Things you slice by are columns.'],
      success: 'Measures for every number, formatted, using DIVIDE.',
      quiz: KIND,
      check: ({ answers }) => quizCheck('quiz', KIND, answers),
    },
  ],
  build: () => buildPbix('model'),
};

export default pbi4;
