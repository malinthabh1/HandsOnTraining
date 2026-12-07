import type { ModuleSi } from '../course';
import { ADV_MSGS } from './adv-msgs';

const a3: ModuleSi = {
  title: 'උසස් PivotTables',
  tagline: 'Show Values As, සති අනුව කාණ්ඩ කිරීම, slicers සහ GETPIVOTDATA',
  learn: [
    {
      title: 'Show Values As',
      body: [
        'එකම Qty විවිධ ආකාරවලින් පෙන්විය හැක. Qty **Values** වෙතට කිහිප වරක් ඇදගෙන ගොස්, ඉන්පසු සෑම පිටපතක්ම පෙන්වන ආකාරය වෙනස් කරන්න.',
        'PivotTable Fields pane එකේ, සෑම value එකකටම **aggregate** එකක් (Sum, Count, Average…) සහ **Show as** තේරීමක් ඇත.',
      ],
      table: {
        head: ['Show as', 'පිළිතුරු දෙන්නේ'],
        rows: [
          ['% of grand total', 'සෑම line එකක්ම output එකෙන් කොපමණ කොටසක් සෑදුවේද?'],
          ['Running total', 'මේ line එක (හෝ දිනය) වන විට අප කොපමණ සාදා තිබුණේද?'],
          ['Rank (largest first)', 'පළමු, දෙවන… වූයේ කුමන line එකද?'],
        ],
      },
      tip: 'L03, output එකෙන් 22.2% ක් සාදා පළමු ස්ථානයේ සිටී; L02 අවසාන ස්ථානයේ.',
    },
    {
      title: 'දින කාණ්ඩ කිරීම',
      body: [
        'දෛනික rows හැටක් කියවීමට වැඩියි. **Date**, Rows වෙතට දමා, field එක අසල ඇති Group තේරීමෙන් **දින 7** (සති) හෝ **මාස** අනුව කාණ්ඩ කරන්න.',
        'Data දෛනිකව පවතී; සති අනුව එකතු කරන්නේ PivotTable එක පමණි.',
      ],
    },
    {
      title: 'Slicers සහ timelines',
      body: [
        '**PivotTable Analyze › Insert Slicer** මගින් field එකක් සඳහා click කළ හැකි බොත්තම් එක් කරයි. L02 පමණක් බැලීමට L02 click කරන්න; කිහිපයක් තේරීමට Ctrl-click කරන්න.',
        'Slicer එකක **Report Connections** එය එකම data මත ඇති අනෙක් PivotTables වලට සම්බන්ධ කරයි, එබැවින් එක් click එකක් මුළු පිටුවම filter කරයි.',
        '**Timeline** එකක් (desktop සහ web) ඇදගෙන යාමකින් දින සඳහා එයම කරයි.',
      ],
    },
    {
      title: 'GETPIVOTDATA සහ refresh',
      body: [
        '`=` type කර PivotTable එකක් තුළ value එකක් click කරන්න: Excel විසින් `=GETPIVOTDATA("Sum of Qty",$A$3,"Line","L03")` වැනි GETPIVOTDATA formula එකක් ලියයි.',
        'එය value එක labels අනුව කියවයි, එබැවින් PivotTable එක filter, sort හෝ නැවත සකස් කළ විටත් නිවැරදිව පවතී: KPI cells සඳහා ඉතා සුදුසුයි.',
        'PivotTables තනිවම update නොවේ: අලුත් data ආ පසු **Data › Refresh All**.',
      ],
      tip: '"L03" වෙනුවට Line drop-down එකක් ඇති $F$1 වැනි cell එකක් දමන්න, එවිට එක් KPI cell එකකට ඕනෑම line එකක් පෙන්විය හැක.',
    },
  ],
  tasks: {
    pivot: {
      title: 'Line අනුව Qty හි PivotTable එක',
      steps: ['**tblOutput** තුළ click කරන්න › **Insert › PivotTable** › New Worksheet › OK.', '**Line** (Rows) සහ **Qty** (Values) tick කරන්න.'],
      hints: ['වැඩියෙන්ම සෑදුවේ L03: 12,800.'],
      success: 'Lines පහක්, එකකට එක් අංකයක්.',
    },
    'show-as': {
      title: '% of total සහ Rank එක් කරන්න',
      steps: ['**Qty** තවත් දෙවරක් **Values** වෙතට ඇදගෙන යන්න.', 'දෙවන පිටපතේ **Show as**, **% of grand total** ලෙස සකසන්න.', 'තෙවන පිටපතේ **Show as**, **Rank (largest first)** ලෙස සකසන්න.'],
      hints: ['Values area එකේ සෑම value chip එකකටම තමන්ගේම Show as කොටුවක් ඇත.', 'L03 යනු 22.2% සහ rank 1.'],
      success: 'Totals, කොටස් සහ ශ්‍රේණිගත කිරීම පැත්තෙන් පැත්තට.',
    },
    getpivotdata: {
      title: 'GETPIVOTDATA මගින් L03 කියවන්න',
      steps: ['PivotTable sheet එකේ, PivotTable එකට දකුණින් ඇති හිස් cell එකක් click කර `=` type කරන්න.', '**L03** හි **Sum of Qty** value එක click කර [[Enter]] ඔබන්න.'],
      hints: ['Excel ඔබ වෙනුවෙන් GETPIVOTDATA formula එක ලියයි.', 'පිළිතුර 12,800.'],
      success: 'PivotTable එක කෙසේ වෙනස් වුවත් නිවැරදිව පවතින KPI cell එකක්.',
    },
    'group-week': {
      title: 'සති අනුව දෙවන PivotTable එකක්',
      steps: ['tblOutput වෙතින් තවත් PivotTable එකක් සාදන්න (New Worksheet).', '**Date** (Rows) සහ **Qty** (Values) tick කරන්න.', 'Rows area එකේ Date අසල **Group: Days (7)** තෝරන්න.'],
      hints: ['පළමු සතිය, 01-Nov සිට 07-Nov දක්වා, එකතුව 33,644.'],
      success: 'Data rows හැටක්, පිළිතුරු rows දෙකක්.',
    },
    slicer: {
      title: 'Line මත slicer: L02 පෙන්වන්න',
      steps: ['Line අනුව Qty PivotTable එක තුළ click කරන්න › **PivotTable Analyze › Insert Slicer** › Line.', 'Slicer එකේ **L02** click කරන්න.'],
      hints: ['සියලු lines බැලීමට බොත්තම නැවත click කරන්න (හෝ Clear).'],
      success: 'අවධානය අවශ්‍ය line එකට එක් click එකකින් යොමු වන්න.',
    },
    connect: {
      title: 'ප්‍රශ්නාවලිය: refresh සහ connections',
      steps: ['පහත ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['PivotTable එකක් තබා ගන්නේ කුමක්ද, නැවත කියවන්නේ කුමක්ද යන්න සිතන්න.'],
      success: 'ඔබේ PivotTables යාවත්කාලීනව පවතින අතර එකට වැඩ කරයි.',
      quiz: [
        {
          q: 'tblOutput වෙත අලුත් දින එකතු කළා. PivotTables ඒවා පෙන්වන්නේ කුමක් නිසාද?',
          options: ['කිසිවක් නැත: PivotTables තනිවම update වේ', '**Data › Refresh All** (හෝ PivotTable Analyze › Refresh)', 'PivotTable එක මකා නැවත සාදන්න'],
          why: 'PivotTables data වල පිටපතක් තබා ගනී. Refresh, source එක නැවත කියවයි; source එක table එකක් නිසා, කිසිදු range එකක් වෙනස් නොකර අලුත් rows ඇතුළත් වේ.',
        },
        {
          q: 'එක් Line slicer එකක් සාරාංශ PivotTable එක සහ trend PivotChart එක යන දෙකම filter කළ යුතුයි. කෙසේද?',
          options: ['Chart එක සඳහා දෙවන slicer එකක් insert කරන්න', 'Slicer › **Report Connections**: එකම data මත ඇති සෑම PivotTable එකක්ම tick කරන්න', 'Slicer එක copy කර chart එක මත paste කරන්න'],
          why: 'Report Connections මගින් එක් slicer (හෝ timeline) එකකට එකම source මත ඇති සෑම PivotTable එකක්ම පාලනය කළ හැක, එබැවින් මුළු පිටුවම එකට ප්‍රතිචාර දක්වයි.',
        },
        {
          q: 'Slicer එකක් නොකරන, timeline එකක් කරන දෙය කුමක්ද?',
          options: ['එය ඇදගෙන යාමකින් දින අනුව filter කරයි: දින, මාස, කාර්තු හෝ අවුරුදු', 'එය PivotTable එක sort කරයි', 'එය සෑම පැයකටම data refresh කරයි'],
          why: 'Timeline එකක් යනු එක් date field එකක් සඳහා වූ slicer එකකි: ඔබට අවශ්‍ය කාල පරිච්ඡේද හරහා ඇදගෙන යන්න.',
        },
      ],
    },
  },
  msgs: {
    ...ADV_MSGS,
    'Make a PivotTable from tblOutput with Line in Rows and Qty in Values.': 'Line, Rows හි සහ Qty, Values හි ඇතිව tblOutput වෙතින් PivotTable එකක් සාදන්න.',
    'Make the PivotTable of Qty by Line first.': 'මුලින්ම Line අනුව Qty PivotTable එක සාදන්න.',
    'Show one copy of Qty as % of grand total.': 'Qty හි එක් පිටපතක් % of grand total ලෙස පෙන්වන්න.',
    'Show another copy of Qty as Rank (largest first).': 'Qty හි තවත් පිටපතක් Rank (largest first) ලෙස පෙන්වන්න.',
    'Type = and click the L03 value in the PivotTable: the answer should be 12,800.': '= type කර PivotTable එකේ L03 value එක click කරන්න: පිළිතුර 12,800 විය යුතුයි.',
    'Make a PivotTable with Date in Rows and Qty in Values.': 'Date, Rows හි සහ Qty, Values හි ඇතිව PivotTable එකක් සාදන්න.',
    'Group Date by Days (7) in the Rows area.': 'Rows area එකේ Date, Days (7) අනුව කාණ්ඩ කරන්න.',
    'Insert a slicer on Line (PivotTable Analyze › Insert Slicer).': 'Line මත slicer එකක් insert කරන්න (PivotTable Analyze › Insert Slicer).',
    'The slicer should be on Line.': 'Slicer එක Line මත විය යුතුයි.',
    'Click L02 on the slicer.': 'Slicer එකේ L02 click කරන්න.',
  },
};

export default a3;
