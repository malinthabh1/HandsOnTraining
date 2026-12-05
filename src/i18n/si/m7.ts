import type { ModuleSi } from '../course';

const m7: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය: වාර්තාවක් සාදන්න',
  tagline: 'සියලු පාඩම් එකට: table, formulas, highlights, pivot, chart සහ share කිරීම',
  learn: [
    {
      title: 'කාර්ය විස්තරය',
      body: [
        '**Data** sheet එකේ සතියක output ඇත: date, line, style, quantity සහ target. වෙනත් කෙනෙකුට විශ්වාස කළ හැකි, මිනිත්තුවකින් කියවිය හැකි වාර්තාවක් බවට එය පත් කරන්න.',
        'පියවර හයයි, එක් පාඩමකට එකක්. ආරම්භකයින්ට පියවර 3 න් නතර විය හැක; අනෙක් සැමදෙනා හයම නිම කළ යුතුයි.',
        'පිළිවෙළින් වැඩ කරන්න: සෑම පියවරක්ම පෙර පියවර මත ගොඩනැගේ. ඔබ ඉදිරියට යන විට tasks තනිවම tick වේ.',
      ],
    },
    {
      title: 'මතක් කිරීම්',
      keys: ['Format as Table', 'Percentage', '$ references මාරු කරන්න', 'Print preview'],
      body: [
        'Table එකක් තුළ, `=[@Qty]/[@Target]` මගින් මුළු column එකම තනිවම පුරවයි.',
        'Buyers සඳහා lookup table එක: **K1:L4**. XLOOKUP හි එය $ මගින් lock කරන්න.',
        '95% ට අඩු: Less Than කොටුවේ `95%` type කරන්න.',
      ],
    },
  ],
  tasks: {
    table: {
      title: '1. Format as Table කර header එක freeze කරන්න',
      steps: ['Data තුළ click කර [[Ctrl + T]] ඔබන්න › OK.', '**View › Freeze Panes › Freeze Top Row**.'],
      hints: ['Table එක A1:E16 ආවරණය කළ යුතුයි.'],
      success: 'Data සමඟ වර්ධනය වන table එකක්, සහ සැමවිටම පෙනෙන headers.',
    },
    eff: {
      title: '2. Efficiency column එක percentage එකක් ලෙස',
      steps: [
        '**F1** හි `Efficiency` type කරන්න. Table එක එයත් ඇතුළත් වන ලෙස වර්ධනය වේ.',
        '**F2** හි `=[@Qty]/[@Target]` type කර [[Enter]] ඔබන්න: එය තනිවම පහළට පිරේ.',
        'F2:F16 select කර දශම 1 ක් සහිත percentage එකක් ලෙස format කරන්න.',
      ],
      hints: ['Table එකක් තුළ = type කර D2 click කළ විටත් [@Qty] ලැබේ.'],
      success: 'මුළු column එකටම කියවීමට පහසු එක් formula එකක්.',
    },
    cf: {
      title: '3. 95% ට අඩු efficiency highlight කරන්න',
      steps: ['**F2:F16** select කරන්න.', '**Home › Conditional Formatting › Highlight Cells Rules › Less Than** › `95%` › OK.'],
      hints: ['Cells දෙකක් රතු විය යුතුයි: නොවැ. 2 දින L02 සහ නොවැ. 4 දින L04.'],
      success: 'දැන් ගැටලු පිටුවෙන් කැපී පෙනේ.',
    },
    'status-buyer': {
      title: '4. IF මගින් Status, XLOOKUP මගින් Buyer',
      steps: [
        '**G1** `Status`. **G2**: `=IF([@Qty]>=[@Target],"On target","Below")`',
        '**H1** `Buyer`. **H2**: `=XLOOKUP([@Style],$K$2:$K$4,$L$2:$L$4,"Not found")`',
      ],
      hints: ['Table එක තුළ සෑම formula එකක්ම තම column එක ස්වයංක්‍රීයව පුරවයි.', '02-Nov-26 දින L02, Below වන අතර එහි buyer, Buyer B වේ.'],
      success: 'ඕනෑම කෙනෙකුට කියවිය හැකි තීරණ සහ lookups.',
    },
    'pivot-chart': {
      title: '5. Line අනුව Qty හි PivotTable එකක්, ඉන්පසු chart එකක්',
      steps: [
        'Table එක තුළ click කරන්න › **Insert › PivotTable** › New Worksheet › OK. Line, Rows වෙතට, Qty, Values වෙතට.',
        'PivotTable එකේ cell එකක් click කරන්න › **Insert › Column**.',
        'කාරණය කියන title එකක් chart එකට දෙන්න (ඉදිරියෙන්ම සිටියේ කුමන line එකද?).',
      ],
      hints: ['3,920 ක් සමඟ සතියේ ඉදිරියෙන්ම සිටියේ L03 ය.', '“Sum of Qty” වැනි title එකක් විස්තර කරයි, නමුත් කාරණය නොකියයි.'],
      success: 'Clicks දෙකකින් සාරාංශය සහ කතාව.',
    },
    'print-share': {
      title: '6. එක් පිටුවක පළල, ඉන්පසු view-only share කරන්න',
      steps: [
        '**Data** sheet එකේ: **Page Layout › Width › 1 page**. [[Ctrl + P]] මගින් පරීක්ෂා කරන්න.',
        '**Share** › Specific people › **Can view** › Send.',
      ],
      hints: ['පුහුණුව පමණයි: කිසිවක් යවන්නේ නැහැ.'],
      success: 'වාර්තාව මුල සිට අගට සෑදුවා. ඉතා හොඳයි!',
    },
  },
  msgs: {
    'Make the data A1:E16 into a table (Ctrl + T).': 'A1:E16 data, table එකක් බවට පත් කරන්න (Ctrl + T).',
    'Now freeze the top row (View › Freeze Panes).': 'දැන් ඉහළ row එක freeze කරන්න (View › Freeze Panes).',
    'Type the header Efficiency in F1.': 'F1 හි Efficiency header එක type කරන්න.',
    'Column F should be part of the table. Make the table first, then type the header in F1.':
      'Column F, table එකේ කොටසක් විය යුතුයි. මුලින්ම table එක සාදා, ඉන්පසු F1 හි header එක type කරන්න.',
    '{0} is empty. {1}': '{0} හිස්ය. {1}',
    'Fill in the efficiency formula.': 'Efficiency formula එක පුරවන්න.',
    'Fill in the IF formula.': 'IF formula එක පුරවන්න.',
    'Fill in the XLOOKUP formula.': 'XLOOKUP formula එක පුරවන්න.',
    '{0} shows {1}.': '{0} හි {1} පෙන්වයි.',
    '{0} shows “{1}” but should be “{2}”.': '{0} හි “{1}” පෙන්වයි, නමුත් “{2}” විය යුතුයි.',
    'F{0} isn’t formatted as a percentage yet.': 'F{0} තවම percentage ලෙස format කර නැත.',
    'Add a Less Than rule covering F2:F16.': 'F2:F16 ආවරණය වන Less Than rule එකක් එක් කරන්න.',
    'The rule uses {0}. Type 95% (with the % sign).': 'Rule එක {0} භාවිත කරයි. 95% type කරන්න (% ලකුණ සමඟ).',
    'Use XLOOKUP for the Buyer in H2.': 'H2 හි Buyer සඳහා XLOOKUP භාවිත කරන්න.',
    'Make a PivotTable from the Data sheet with Line in Rows and Qty in Values.':
      'Line, Rows තුළත් Qty, Values තුළත් ඇති ලෙස Data sheet එකෙන් PivotTable එකක් සාදන්න.',
    'Insert a column chart from the PivotTable.': 'PivotTable එකෙන් column chart එකක් insert කරන්න.',
    'Use a column chart to compare the lines.': 'Lines සංසන්දනය කිරීමට column chart එකක් භාවිත කරන්න.',
    'Give the chart a title that states the point.': 'කාරණය කියන title එකක් chart එකට දෙන්න.',
    'Set Width to 1 page on the Data sheet.': 'Data sheet එකේ Width එක 1 page ලෙස සකසන්න.',
    'Now share it with Specific people as Can view.': 'දැන් එය Specific people සමඟ Can view ලෙස share කරන්න.',
  },
};

export default m7;
