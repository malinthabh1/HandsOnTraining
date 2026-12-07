import type { ModuleSi } from '../course';
import { ADV_MSGS } from './adv-msgs';

const a6: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය: line efficiency dashboard',
  tagline: 'Raw data සිට තනිවම update වන dashboard එකක් දක්වා මුළු පාඨමාලාවම එකට',
  learn: [
    {
      title: 'කාර්ය විස්තරය',
      body: [
        '**Data** sheet එකේ 2026 නොවැම්බර් 1–12 දක්වා raw output ඇත. පුහුණුවේ line efficiency dashboard එක සාදන්න: tblOutput › spill වන සාරාංශයක් › KPIs, combo chart එකක් සහ formula rule එකක්.',
        'සෑම පියවරක්ම එක් පාඩමක් භාවිත කරයි. පිළිවෙළින් වැඩ කරන්න; සෑම task එකක්ම තනිවම tick වේ.',
        'Target efficiency ඇත්තේ **TargetEff** නම් කළ එක් cell එකක ය: එය වෙනස් කරන්න, highlighting එය අනුගමනය කරයි.',
      ],
    },
    {
      title: 'මතක් කිරීම්',
      keys: ['Format as Table', '$ references මාරු කරන්න', 'Percentage'],
      body: ['Buyers ඇත්තේ Styles sheet එකේ **tblStyles** හි ය.', '`A4#` යනු A4 න් ආරම්භ වන මුළු spill එකයි.', 'Formula rule එකක් ලියන්නේ range එකේ පළමු row එක සඳහා, column එකට පෙර $ සමඟ ය.'],
    },
  ],
  tasks: {
    setup: {
      title: '1. tblOutput table එක සහ TargetEff නම',
      steps: ['Data තුළ click කරන්න › [[Ctrl + T]] › OK. Table එක `tblOutput` ලෙස නම් කරන්න (Table Design).', '**I2** click කර Name Box හි එය `TargetEff` ලෙස නම් කරන්න.'],
      hints: ['I2 හි 95% ඇත.'],
      success: 'ව්‍යුහගත source එකක් සහ නම් කළ input එකක්.',
    },
    buyer: {
      title: '2. XLOOKUP සමඟ Buyer column එක',
      steps: ['**F1** හි `Buyer` type කරන්න.', '**F2** හි: `=XLOOKUP([@Style],tblStyles[Style],tblStyles[Buyer],"Not found")`'],
      hints: ['Formula එක මුළු column එකම තනිවම පුරවයි.', 'ST-221 අයත් වන්නේ Buyer B ට ය.'],
      success: 'සෑම row එකක්ම තම buyer දනී.',
    },
    summary: {
      title: '3. Dashboard එකේ spill වන සාරාංශය',
      steps: ['**A4**: `=SORT(UNIQUE(tblOutput[Line]))`', '**B4**: `=SUMIFS(tblOutput[Qty],tblOutput[Line],A4#)`', '**C4**: `=SUMIFS(tblOutput[Target],tblOutput[Line],A4#)`', '**D4**: `=LET(qty,B4#,target,C4#,IF(target=0,0,qty/target))` සහ D4:D8 % ලෙස format කරන්න.'],
      hints: ['සෑම formula එකක්ම row 8 දක්වා පහළට spill වේ.', 'L02 ඇත්තේ 90.5% යි.'],
      success: 'අලුත් line එකක් ආ විට වර්ධනය වන සාරාංශයක්.',
    },
    'kpi-chart': {
      title: '4. KPI සහ combo chart',
      steps: ['**F4**: `=SUM(B4#)` (මුළු output).', '**A3:C8** select කරන්න › **Insert › Column**, ඉන්පසු **Chart Design › Series Chart Type** › Target රේඛාවක් ලෙස.', 'Chart එකට එහි පණිවිඩය කියන, **L02** සඳහන් කරන title එකක් දෙන්න.'],
      hints: ['F4 හි 57,650 පෙන්වයි.'],
      success: 'ප්‍රධාන අංකය සහ ඊට පිටුපසින් ඇති චිත්‍රය.',
    },
    cf: {
      title: '5. TargetEff ට අඩු lines highlight කරන්න',
      steps: ['**A4:D8** select කරන්න › **Conditional Formatting › New Rule… (use a formula)**.', 'Formula: `=$D4<TargetEff`, රතු style එකක් තෝරන්න › OK.'],
      hints: ['95% ට අඩු වන්නේ L02 පමණි.'],
      success: 'TargetEff වෙනස් කරන්න, highlight එක එය අනුගමනය කරයි.',
    },
    pivot: {
      title: '6. % of total සහ slicer එකක් සහිත PivotTable',
      steps: ['tblOutput වෙතින්: **Insert › PivotTable** › New Worksheet. Line, Rows හි, Qty, Values හි.', 'Qty **% of grand total** ලෙස පෙන්වන්න.', '**Insert Slicer** › Line, සහ line එකක් click කරන්න.'],
      hints: ['විශාලතම කොටස L03 ට ය: 22.2%.'],
      success: 'ගැඹුරට සොයා බැලීමට කැමති ඕනෑම කෙනෙකුට අන්තර්ක්‍රියාකාරී view එකක්.',
    },
    script: {
      title: '7. දිනය සටහන් කරන script එකක්',
      steps: ['**Dashboard** හි: **Automate › Record Actions**.', '**H1** click කර `=TODAY()` type කර [[Enter]] ඔබන්න. ඉන්පසු **Stop**.', '**Automate › All Scripts** වෙතින් script එක run කරන්න.'],
      hints: ['Dashboard එක අවසන් වරට refresh කළේ කවදාද යන්න පාඨකයන් දකින්නේ H1 හි ය.'],
      success: 'පාඨමාලාව සම්පූර්ණයි. සුබ පැතුම්!',
    },
  },
  msgs: {
    ...ADV_MSGS,
    'Make the data A1:E61 into a table (Ctrl + T).': 'A1:E61 data table එකක් බවට පත් කරන්න (Ctrl + T).',
    'The table is still called {0}. Rename it to tblOutput.': 'Table එකේ නම තවමත් {0}. එය tblOutput ලෙස නැවත නම් කරන්න.',
    'TargetEff should point to I2.': 'TargetEff යොමු විය යුත්තේ I2 වෙතයි.',
    'Type the header Buyer in F1.': 'F1 හි Buyer header එක type කරන්න.',
    'Use XLOOKUP in F2.': 'F2 හි XLOOKUP භාවිත කරන්න.',
    'Use SORT(UNIQUE(…)) in A4.': 'A4 හි SORT(UNIQUE(…)) භාවිත කරන්න.',
    'Use LET in D4.': 'D4 හි LET භාවිත කරන්න.',
    'Format D4:D8 as a percentage.': 'D4:D8 percentage එකක් ලෙස format කරන්න.',
    'Insert a column chart from A3:C8.': 'A3:C8 වෙතින් column chart එකක් insert කරන්න.',
    'Use the name TargetEff in the rule.': 'Rule එකේ TargetEff නම භාවිත කරන්න.',
    'The rule should colour only the L02 row (row 5).': 'Rule එක පාට කළ යුත්තේ L02 row එක (row 5) පමණයි.',
    'Make a PivotTable from tblOutput with Line in Rows.': 'Line, Rows හි ඇතිව tblOutput වෙතින් PivotTable එකක් සාදන්න.',
    'Show Qty as % of grand total.': 'Qty, % of grand total ලෙස පෙන්වන්න.',
    'Insert a slicer on Line.': 'Line මත slicer එකක් insert කරන්න.',
    'Click a line on the slicer.': 'Slicer එකේ line එකක් click කරන්න.',
    'Record a script on the Dashboard that types in H1.': 'H1 හි type කරන script එකක් Dashboard එකේ record කරන්න.',
  },
};

export default a6;
