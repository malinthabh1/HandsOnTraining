import type { ModuleSi } from '../course';
import { ADV_MSGS } from './adv-msgs';

const a1: ModuleSi = {
  title: 'Data පදනම',
  tagline: 'ව්‍යුහගත tables, නම් කළ inputs සහ එකිනෙක මත රඳා පවතින drop-downs',
  learn: [
    {
      title: 'පදනම මුලින්ම එන්නේ ඇයි',
      body: [
        'මේ පාඨමාලාවේ සෑම dashboard, PivotTable සහ formula එකක්ම කියවන්නේ එකම raw data ය: **tblOutput**, 2026 නොවැම්බර් 1–12 දක්වා lines පහක output.',
        'Raw data පිරිසිදු හා ව්‍යුහගත නම්, අලුත් rows එන විටත් ඒ මත ගොඩනගන සියල්ල වැඩ කරයි. එසේ නැත්නම්, සෑම වාර්තාවක්ම අතින් හදන්න සිදු වේ.',
        'පුරුදු තුනක්: data **නමක් සහිත table** එකක තබන්න, වෙනස් කරන අංක **නම් කළ input cells** වල තබන්න, සහ **drop-down lists** මගින් වැරදි මූලාශ්‍රයේදීම නවත්වන්න.',
      ],
    },
    {
      title: 'Structured references',
      body: [
        'Table එකකට නමක් ඇත. **Table Design › Table Name** හි අර්ථවත් නමක් දෙන්න: Table1 වෙනුවට `tblOutput`.',
        'එවිට formulas columns හඳුන්වන්නේ නමෙන්, ඒවා table එක සමඟ වර්ධනය වේ:',
      ],
      table: {
        head: ['ඔබ ලියන්නේ', 'එහි තේරුම'],
        rows: [
          ['`tblOutput[Qty]`', 'මුළු Qty column එක (data පමණයි, header හෝ total නැතිව)'],
          ['`[@Qty]`', 'මේ row එකේ Qty (table එක තුළ)'],
          ['`tblOutput[#Totals]`', 'Total Row එක'],
        ],
      },
      tip: 'අලුත් දින එකතු කළ විට `=SUM(tblOutput[Qty])` කිසිදා වෙනස් කිරීමට අවශ්‍ය නැත.',
    },
    {
      title: 'නම් කළ inputs',
      body: [
        'Formulas බොහොමයක භාවිත වන අගයක් (target efficiency, shift එකක මිනිත්තු) label එකක් සහිත, නමක් ඇති එක් cell එකක තිබිය යුතුයි.',
        '**Name Box:** cell එක select කර, Name Box හි (formula bar එකට වමින්) `TargetEff` වැනි නමක් type කර [[Enter]] ඔබන්න.',
        '**Create from Selection:** labels සහ values එකට select කර, **Formulas › Create from Selection › Left column**. එක් click එකකින් සියල්ල නම් වේ.',
        '**Name Manager** (Formulas tab) සෑම නමක්ම, එය යොමු වන තැන පෙන්වන අතර ඒවා edit හෝ delete කිරීමට ඉඩ දෙයි.',
      ],
      tip: '`=Operators*Minutes` තමන්ම පැහැදිලි කරයි; `=$K$4*$K$3` එසේ නොකරයි.',
    },
    {
      title: 'රඳා පවතින drop-downs',
      body: [
        'Drop-down list එකක් (Data › Data Validation › List) අක්ෂර වැරදි නවත්වයි. **රඳා පවතින** drop-down එකක් පෙන්වන්නේ පෙර තේරීමට ගැළපෙන තේරීම් පමණි: L03 තෝරන්න, L03 හි සාදන styles පමණක් පෙනේ.',
        'පියවර දෙකකින් සාදන්න: FILTER formula එකක් ගැළපෙන styles ලැයිස්තු කරයි, ඉන්පසු දෙවන drop-down එක `#` සමඟ එම spill එක source ලෙස ගනී:',
        'G2 හි `=FILTER(tblLineStyles[Style],tblLineStyles[Line]=E2)`, සහ validation source එක `=$G$2#`.',
        '`#` යනු “අද එය කොතරම් දිග වුවත්, මුළු spill එකම” යන්නයි.',
      ],
    },
  ],
  tasks: {
    tbl: {
      title: 'Table එක tblOutput ලෙස නම් කර Total Row එකක් එක් කරන්න',
      steps: [
        '**Data** sheet එකේ data තුළ ඕනෑම cell එකක් click කරන්න.',
        '**Table Design › Table Name**: `tblOutput` type කර [[Enter]] ඔබන්න.',
        'Table Design හි **Total Row** tick කරන්න.',
      ],
      hints: ['Table නම්වල හිස්තැන් නැත. tbl උපසර්ගය එය table එකක් බව සැමට කියයි.', 'Total Row එක අවසාන දිනයට පහළින් පෙනේ; එය Target හි එකතුව පෙන්වයි.'],
      success: 'දැන් formulas වලට D2:D61 වෙනුවට tblOutput[Qty] කිව හැක.',
    },
    names: {
      title: 'Input cells තුන නම් කරන්න',
      steps: [
        '**K2** click කර, **Name Box** හි `TargetEff` type කර [[Enter]] ඔබන්න.',
        '**J3:K4** (labels සහ values) select කරන්න › **Formulas › Create from Selection** › Left column › OK.',
        'තුනම දැකීමට **Formulas › Name Manager** විවෘත කරන්න.',
      ],
      hints: ['මුලින්ම Name Box click කරන්න: ඔබ ඒ මත type කරන තුරු එහි K2 පෙන්වයි.', 'Create from Selection, J3:J4 හි labels නම් ලෙස භාවිත කරයි.'],
      success: 'දැන් TargetEff, Minutes සහ Operators ඕනෑම formula එකක භාවිත කළ හැක.',
    },
    'use-names': {
      title: 'Formulas වල නම් භාවිත කරන්න',
      steps: ['**K6** හි `=Operators*Minutes` type කරන්න (එක් shift එකක ඇති මිනිත්තු).', '**K7** හි `=SUM(tblOutput[Qty])` type කරන්න.'],
      hints: ['නමක් type කරන විට Excel එය යෝජනා කරයි: පිළිගැනීමට Tab ඔබන්න.', 'K6 හි 8,640 සහ K7 හි 57,650 පෙන්විය යුතුයි.'],
      success: 'ඕනෑම කෙනෙකුට කියවිය හැකි, data වර්ධනය වන විටත් වැඩ කරන formulas.',
    },
    'filter-styles': {
      title: 'තෝරාගත් line එකේ styles FILTER මගින් ලැයිස්තු කරන්න',
      steps: [
        '**Lists** sheet එකේ **E2** හි දැනටමත් Line drop-down එකක් ඇත.',
        '**G2** හි `=FILTER(tblLineStyles[Style],tblLineStyles[Line]=E2)` type කර [[Enter]] ඔබන්න.',
        'පිළිතුර පහළට spill වේ: style එකකට එක් cell එකක්. E2 වෙනස් කර එය update වන ආකාරය බලන්න.',
      ],
      hints: ['Formula එක ඇත්තේ G2 හි පමණයි; පහළ cells එහි spill එකයි (නිල් border එක).', 'L01 සඳහා ST-104 සහ ST-415 පෙනිය යුතුයි.'],
      success: 'එක් formula එකක්, styles කීයක් ඇත්ද පිළිතුරු එතරම්.',
    },
    dependent: {
      title: 'Style drop-down එක Line මත රඳා පවතින ලෙස සාදන්න',
      steps: ['**F2** select කරන්න › **Data › Data Validation** › List.', 'Source: `=$G$2#` › OK.', 'E2 හි **L03** තෝරා, ඉන්පසු F2 drop-down එක විවෘත කර එහි style එකක් තෝරන්න.'],
      hints: ['# නිසා list එක spill එක තරම් දිග වේ, එබැවින් අලුත් styles තනිවම පෙනේ.', 'L03 හි ST-104 සහ ST-330 සාදයි.'],
      success: 'Line එක නොසාදන style එකක් කිසිවෙකුට තෝරාගත නොහැක.',
    },
    hygiene: {
      title: 'ප්‍රශ්නාවලිය: data පිරිසිදුකම',
      steps: ['පහත ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['PivotTable එකක් හෝ SUM එකක් මේ data ගැන කුමක් සිතයිද යන්න සිතන්න.'],
      success: 'පිරිසිදු data ඇතුළට, විශ්වාස කළ හැකි වාර්තා පිටතට.',
      quiz: [
        {
          q: 'Line column එකේ “L01”, “Line 1”, “L-1” සහ “l01” ඇත. ස්ථිර විසඳුම කුමක්ද?',
          options: ['එලෙසම තබන්න: PivotTables කෙසේ හෝ ඒවා කාණ්ඩ කරයි', 'සෑම තැනම එකම අක්ෂර වින්‍යාසය භාවිත කර column එක drop-down list එකක් කරන්න', 'අමුතු ඒවා රතු පාට කරන්න'],
          why: 'PivotTable එකකට පෙනෙන්නේ වෙනස් lines හතරකි. Drop-down එකකින් බලාත්මක කළ එක් අක්ෂර වින්‍යාසයක්, මිනිසුන් type කරන විටත් එය පිරිසිදුව තබයි.',
        },
        {
          q: 'වෙනත් පද්ධතියකින් ආ quantities text ලෙස ඇත (වමට පෙළගැසී, SUM මගින් 0 ලැබේ). ඔබ කුමක් කරන්නද?',
          options: ['ඕනෑම formula එකක් ඒවා භාවිත කිරීමට පෙර numbers බවට පරිවර්තනය කරන්න', 'Totals අතින් type කරන්න', 'Cells Number ලෙස format කර ඉදිරියට යන්න'],
          why: 'Format එක වෙනස් කිරීමෙන් text, number බවට පත් නොවේ. මුලින් පරිවර්තනය කරන්න (කොළ ත්‍රිකෝණය › Convert to Number, හෝ VALUE).',
        },
        {
          q: 'Raw data එක් header row එකක් සහිත, හිස් rows හෝ merged cells නැති එක් සමතල table එකක් ලෙස තබන්නේ ඇයි?',
          options: ['එය වඩා හොඳින් print වේ', 'Tables, PivotTables, FILTER සහ slicers සියල්ල එය බලාපොරොත්තු වන නිසා, ඒ මත ගොඩනගන සියල්ල දිගටම වැඩ කරයි', 'එසේ නැත්නම් Excel එය විවෘත කිරීම ප්‍රතික්ෂේප කරයි'],
          why: 'මේ පාඨමාලාවේ සෑම උසස් මෙවලමක්ම සමතල table එකක් කියවයි. Data තුළ merged cells සහ subtotal rows, sorting, filtering සහ PivotTables කඩාකප්පල් කරයි.',
        },
      ],
    },
  },
  msgs: {
    ...ADV_MSGS,
    'The data on the Data sheet should be a table.': 'Data sheet එකේ data table එකක් විය යුතුයි.',
    'The table is still called {0}. Rename it to tblOutput in Table Design.': 'Table එකේ නම තවමත් {0}. Table Design හි එය tblOutput ලෙස නැවත නම් කරන්න.',
    'Now tick Total Row in Table Design.': 'දැන් Table Design හි Total Row tick කරන්න.',
    '{0} should point to {1}.': '{0} යොමු විය යුත්තේ {1} වෙතයි.',
    'K6 should use the names: =Operators*Minutes.': 'K6 නම් භාවිත කළ යුතුයි: =Operators*Minutes.',
    'K7 should use the structured reference tblOutput[Qty].': 'K7, tblOutput[Qty] structured reference එක භාවිත කළ යුතුයි.',
    'Type the FILTER formula in G2.': 'G2 හි FILTER formula එක type කරන්න.',
    'G2 should list the styles of {0}: {1}.': 'G2 මගින් {0} හි styles ලැයිස්තු කළ යුතුයි: {1}.',
    'Add a drop-down list to F2 (Data › Data Validation).': 'F2 ට drop-down list එකක් එක් කරන්න (Data › Data Validation).',
    'Use =$G$2# as the source of the F2 list.': 'F2 list එකේ source ලෙස =$G$2# භාවිත කරන්න.',
    'Pick L03 in E2.': 'E2 හි L03 තෝරන්න.',
    'Now pick a style for L03 in F2.': 'දැන් F2 හි L03 සඳහා style එකක් තෝරන්න.',
    'Pick the style from the F2 drop-down arrow.': 'F2 drop-down ඊතලයෙන් style එක තෝරන්න.',
  },
};

export default a1;
