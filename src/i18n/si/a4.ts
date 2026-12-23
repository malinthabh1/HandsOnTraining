import type { ModuleSi } from '../course';
import { ADV_MSGS } from './adv-msgs';

const a4: ModuleSi = {
  title: 'Dashboards',
  tagline: 'KPIs, actual-vs-target combo chart එකක්, formula rules සහ detail පාලනය කරන drop-down එකක්',
  learn: [
    {
      title: 'සැලසුම් මූලධර්ම',
      body: [
        'Dashboard එකක් යනු data ගොඩක් නොව, තීරණ ගැනීමේ මෙවලමකි. එය මිනිසුන් සෑම උදෑසනකම අසන ප්‍රශ්නවලට එක් තිරයකින් පිළිතුරු දෙයි.',
        '**KPIs මුලින්:** මිනිසුන් පරීක්ෂා කරන අංක 3–5, ඉහළින් හරහට. **ප්‍රධාන chart එක** විශාලතම ඉඩෙහි. **විස්තර** පහළින්. Filters එක් column එකක.',
        '**සෑම chart එකක්ම ප්‍රශ්නයකට පිළිතුරු දෙයි:** එහි title එක “L02 is below target” වැනි පිළිතුර කියයි.',
        '**නිහඬ design:** සන්දර්භය සඳහා අළු පාට, ක්‍රියාමාර්ග අවශ්‍ය දෙයට එක් accent පාටක්. Gridlines අක්‍රිය කරන්න (**View › Gridlines**).',
      ],
    },
    {
      title: 'ස්ථර තුනක්',
      body: [
        '**Data** (tblOutput) › **ගණනය කිරීම්** (line එකකට SUMIFS, target හි %, status) › **dashboard** (පෙන්වීම පමණක් කරන KPIs සහ charts).',
        'වෙනත් sheet එකක formulas වලට table එක නමින් කියවිය හැක: `=SUMIFS(tblOutput[Qty],tblOutput[Line],A8)`.',
      ],
    },
    {
      title: 'එක් chart එකක actual vs target',
      body: [
        'Line, Actual සහ Target select කරන්න › **Insert › Column**. Series දෙකම bars ලෙස පෙනේ.',
        'Chart එක select කර ඇතිව: **Chart Design › Series Chart Type** › **Target** රේඛාවක් ලෙස පෙන්වන්න. Bars සෑදූ දේ පෙන්වයි, රේඛාව සැලසූ දේ පෙන්වයි.',
      ],
    },
    {
      title: 'ඔබේ නීති අනුගමනය කරන formatting',
      body: [
        '**Home › Conditional Formatting › New Rule (use a formula)**. Range එකේ පළමු row එක සඳහා formula එක ලියන්න; එය TRUE හෝ FALSE දිය යුතුයි.',
        'Column එකට පෙර ඇති $ නිසා සෑම cell එකක්ම එකම column එක දෙස බලයි, එබැවින් මුළු row එකම එක් අගයකින් විනිශ්චය වේ.',
      ],
      table: {
        head: ['Rule formula', 'යොදන්නේ', 'ප්‍රතිඵලය'],
        rows: [
          ['`=$D8<0.95`', 'A8:E12', 'Target හි 95% ට අඩු lines රතු වේ'],
          ['`=$A2=MAX($A$2:$A$61)`', 'A2:E61', 'නවතම දිනය කැපී පෙනේ'],
          ['`=ISBLANK($D2)`', 'D2:D61', 'නැති quantities කැපී පෙනේ'],
        ],
      },
    },
  ],
  tasks: {
    calc: {
      title: 'ගණනය කිරීමේ table එක පුරවන්න',
      steps: ['**B8** හි: `=SUMIFS(tblOutput[Qty],tblOutput[Line],A8)` සහ B12 දක්වා පහළට fill කරන්න.', '**D8** හි: `=B8/C8` (% ලෙස format කරන්න). **E8** හි: `=IF(D8>=1,"On target","Below")`. දෙකම පහළට fill කරන්න.'],
      hints: ['Targets දැනටමත් C8:C12 හි ඇත.', 'L01 සෑදුවේ 12,170; L02 එහි target එකෙන් 90.5% ක සිටී.'],
      success: 'Dashboard එකේ සෑම අංකයක්ම මෙතැනින් පැමිණේ.',
    },
    kpis: {
      title: 'KPI cells හතරක්',
      steps: ['**A4** මුළු output: `=SUM(B8:B12)`', '**B4** efficiency: `=A4/SUM(C8:C12)` (% ලෙස format කරන්න)', '**C4** target හි ඇති lines: `=COUNTIF(E8:E12,"On target")`', '**D4** ක්‍රියාමාර්ග අවශ්‍ය: `=XLOOKUP(MIN(D8:D12),D8:D12,A8:A12)`'],
      hints: ['බලාපොරොත්තු: 57,650 · 99.4% · 3 · L02.'],
      success: 'මිනිසුන් මුලින්ම සොයන අංක හතර.',
    },
    combo: {
      title: 'Actual සහ target සසඳන combo chart එකක්',
      steps: ['**A7:C12** select කරන්න › **Insert › Column**.', 'Chart එක select කර ඇතිව: **Chart Design › Series Chart Type** › Show “Target” as a line.', 'පිළිතුර කියන title එකක් දී, **L02** සඳහන් කරන්න.'],
      hints: ['“L02 is the only line clearly below target” වැනි title එකක් පාඨකයාට දැකිය යුතු දේ කියයි.'],
      success: 'සැලැස්ම සහ output අතර පරතරය එක බැල්මකින් පෙනේ.',
    },
    'cf-rule': {
      title: '95% ට අඩු lines සඳහා formula rule එකක්',
      steps: ['**A8:E12** select කරන්න › **Home › Conditional Formatting › New Rule… (use a formula)**.', 'Formula: `=$D8<0.95`, රතු style එකක් තෝරන්න › OK.'],
      hints: ['රතු විය යුත්තේ L02 row එක පමණයි: L04 ඇත්තේ 96.9% යි.', 'D ට පෙර $ නැත්නම්, සෑම column එකක්ම වෙනස් column එකක් දෙස බලයි.'],
      success: 'ක්‍රියාමාර්ග අවශ්‍ය එකම line එක කැපී පෙනේ.',
    },
    detail: {
      title: 'Drop-down එකකින් පාලනය වන detail table එක',
      steps: ['**B15** හි Line drop-down එකක් ඇත (දැන් L02).', '**A17** හි: `=FILTER(tblOutput,tblOutput[Line]=B15)`', 'B15 හි වෙනත් line එකක් තෝරා detail වෙනස් වන ආකාරය බලන්න, ඉන්පසු එය නැවත **L02** ලෙස සකසන්න.'],
      hints: ['Column A දැනටමත් dates ලෙස format කර ඇත.', 'L02 හි rows 12 ක් ඇත, දිනකට එකක්.'],
      success: 'එක් sheet එකක් ඕනෑම line එකක detail පෙන්වයි.',
    },
    gridlines: {
      title: 'Gridlines අක්‍රිය කරන්න',
      steps: ['**Dashboard** sheet එකේ: **View › Gridlines** (untick).'],
      hints: ['Gridlines වැඩ කිරීමට ය; ඒවා නැතිව dashboards වඩා සන්සුන් ලෙස පෙනේ.'],
      success: 'වාර්තාවක් සේ කියවෙන පිරිසිදු පිටුවක්.',
    },
  },
  msgs: {
    ...ADV_MSGS,
    'B8 should read the table: SUMIFS(tblOutput[Qty],…).': 'B8 table එක කියවිය යුතුයි: SUMIFS(tblOutput[Qty],…).',
    'Format B4 as a percentage.': 'B4 percentage එකක් ලෙස format කරන්න.',
    'Insert a column chart from A7:C12.': 'A7:C12 වෙතින් column chart එකක් insert කරන්න.',
    'The chart should show both Actual and Target (select A7:C12).': 'Chart එක Actual සහ Target දෙකම පෙන්විය යුතුයි (A7:C12 select කරන්න).',
    'The rule should colour only the L02 row (A9:E9). Check the $ and the 0.95.': 'Rule එක පාට කළ යුත්තේ L02 row එක (A9:E9) පමණයි. $ සහ 0.95 පරීක්ෂා කරන්න.',
    'Type the FILTER formula in A17.': 'A17 හි FILTER formula එක type කරන්න.',
    'Set B15 back to L02.': 'B15 නැවත L02 ලෙස සකසන්න.',
    'Turn off gridlines on the Dashboard sheet (View tab).': 'Dashboard sheet එකේ gridlines අක්‍රිය කරන්න (View tab).',
  },
};

export default a4;
