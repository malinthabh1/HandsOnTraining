import type { ModuleSi } from '../course';
import { ADV_MSGS } from './adv-msgs';

const a5: ModuleSi = {
  title: 'ස්වයංක්‍රීයකරණය සහ එකට වැඩ කිරීම',
  tagline: 'Office Script එකක් record කර, අලුත් data මත run කර, inputs ආරක්ෂා කර workbook එක ලේඛනගත කරන්න',
  learn: [
    {
      title: 'Office Scripts',
      body: [
        '**Office Script** එකක් ඔබ කරන දේ (sort, format, type) record කර අද data මත නැවත ධාවනය කරයි. එය macro එකක web version එකයි.',
        '**Automate › Record Actions**, routine එක එක් වරක් කරන්න, ඉන්පසු **Stop**. Script එක save වන අතර එහි code එක පෙන්වයි: ඔබට කියවා edit කළ හැකි TypeScript.',
        '**Automate › All Scripts** ඒවා ලැයිස්තු කරයි; එකක් නැවත ධාවනය කිරීමට **Run** click කරන්න.',
      ],
      tip: 'මුලින් පිටපතක record කරන්න, routine එක කෙටියෙන් තබන්න: එක් script එකක්, එක් කාර්යයක්.',
    },
    {
      title: 'Scripts, VBA සහ Power Automate',
      table: {
        head: ['මෙවලම', 'ධාවනය වන්නේ', 'භාවිතය'],
        rows: [
          ['VBA macro', 'Excel desktop පමණයි', 'පැරණි workbooks (.xlsm); browser එකේ නැත'],
          ['Office Script', 'Excel for the web (සහ desktop)', 'අලුත් data මත routine එකක් නැවත කිරීම'],
          ['Power Automate', 'Cloud එකේ', 'කාලසටහනකට හෝ file එකක් ආ විට script එකක් ධාවනය කිරීම'],
        ],
      },
    },
    {
      title: 'එකට වැඩ කිරීම',
      body: [
        'Formulas කඩාකප්පල් නොවන ලෙස sheet එක **Protect** කරන්න: මුලින් input cells unlock කරන්න ([[Ctrl + 1]] › Protection), ඉන්පසු **Review › Protect Sheet**.',
        '**Sheet View** (View tab) මගින් අනෙක් අයට බාධා නොකර share කළ file එකක් සෑම කෙනෙකුටම sort සහ filter කළ හැක.',
        '**Comments** සහ **@mentions** cell එක මතම ප්‍රශ්නයක් අසයි. **Version History** පැරණි පිටපතක් නැවත ගෙන එයි.',
        '**Read Me** sheet එකක් workbook එක කුමක් සඳහාද, එහි අයිතිකරු කවුද, අවසන් update කළේ කවදාද සහ data පැමිණෙන්නේ කොහෙන්ද යන්න කියයි.',
      ],
    },
  ],
  tasks: {
    record: {
      title: 'Script එකක් record කරන්න: වාර්තාව sort කර දිනය සටහන් කරන්න',
      steps: ['**Report** sheet එකේ: **Automate › Record Actions**.', 'Qty column එකේ cell එකක් click කරන්න › **Data › Sort Largest to Smallest**.', '**B1** click කර `=TODAY()` type කර [[Enter]] ඔබන්න.', '**Automate › Stop**. පෙනෙන code එක කියවන්න.'],
      hints: ['Save වන්නේ record කරන අතරතුර කළ පියවර පමණි.', 'වැරැද්දක් කළා නම්, නැවත record කරන්න: නවතම script එක ගණන් ගනී.'],
      success: 'ඔබේ routine එක දැන් එක් click එකක් දුරින්.',
    },
    run: {
      title: 'අලුත් data, ඉන්පසු script එක run කරන්න',
      steps: ['ප්‍රමාද වූ අංකයක් ආවා සේ **C5:C9** හි එක් quantity එකක් වෙනස් කරන්න (උදා: කුඩාම එක විශාලතම කරන්න).', '**Automate › All Scripts** › ඔබේ script එක › **Run**.'],
      hints: ['අලුත් අංකය නිවැරදි තැනට එන ලෙස table එක නැවත sort වේ.'],
      success: 'එක් වරක් record කළා, අවශ්‍ය තරම් වාර run කරන්න.',
    },
    protect: {
      title: 'Inputs sheet එක ආරක්ෂා කරන්න, inputs තවමත් edit කළ හැකිව',
      steps: ['**B2:B4** select කරන්න › [[Ctrl + 1]] › Protection › **Locked** untick කරන්න › OK.', '**Review › Protect Sheet**.'],
      hints: ['B6 හි formula එකක් ඇති නිසා එය locked ලෙසම තිබිය යුතුයි.'],
      success: 'මිනිසුන්ට inputs වෙනස් කළ හැකි නමුත් formulas වෙනස් කළ නොහැක.',
    },
    readme: {
      title: 'Read Me sheet එක පුරවන්න',
      steps: ['**Read Me** හි **B2:B5** පුරවන්න: workbook එක කුමක් සඳහාද, අයිතිකරු කවුද, අවසන් update කළේ කවදාද, සහ data පැමිණෙන්නේ කොහෙන්ද.'],
      hints: ['එකකට එක් වාක්‍යයක් ප්‍රමාණවත්. ඊළඟට file එක විවෘත කරන කෙනා ඔබට ස්තුති කරයි.'],
      success: 'Workbook එක තමන්ම පැහැදිලි කරයි.',
    },
    choose: {
      title: 'ප්‍රශ්නාවලිය: නිවැරදි මෙවලම',
      steps: ['පහත ප්‍රශ්න හතරට පිළිතුරු දෙන්න.'],
      hints: ['සෑම මෙවලමක්ම ධාවනය වන්නේ කොතැනද යන්න සිතන්න.'],
      success: 'කුමන කාර්යයට කුමන මෙවලමද යන්න ඔබ දන්නවා.',
      quiz: [
        {
          q: 'ඔබ Excel for the web හි වැඩ කරන අතර routine එකක් ස්වයංක්‍රීය කිරීමට අවශ්‍යයි. කුමන මෙවලමද?',
          options: ['VBA macro එකක්', 'Office Script එකක් (Automate tab)', 'PivotTable එකක්'],
          why: 'VBA macros browser එකේ ධාවනය නොවේ. Office Scripts යනු OneDrive හි ගබඩා වන, Excel for the web හි ධාවනය වන TypeScript ය.',
        },
        {
          q: 'කිසිවෙකු file එක විවෘත නොකර, වාර්තාව සෑම උදෑසනකම 7:00 ට sort කර දිනය සටහන් විය යුතුයි. කෙසේද?',
          options: ['කාලසටහනකට Office Script එක ධාවනය කරන Power Automate flow එකක්', 'File එක රාත්‍රිය පුරා විවෘතව තබන්න', 'සෑම උදෑසනකම Run ඔබන ලෙස කෙනෙකුගෙන් ඉල්ලන්න'],
          why: 'Power Automate (Automate › Automate Work) මගින් කාලසටහනකට හෝ file එකක් ආ විට script එකක් ධාවනය කළ හැක.',
        },
        {
          q: 'දෙදෙනෙක් එකම share කළ workbook එක එකවර filter කරයි. එකිනෙකාගේ view එක වෙනස් නොවීමට කුමක් කළ යුතුද?',
          options: ['සෑම කෙනෙක්ම file එකේ පිටපතක් සාදයි', '**View › Sheet View › New**: සෑම කෙනෙකුටම තමන්ගේම sorting සහ filtering සහිත පෞද්ගලික view එකක්', 'වාරයෙන් වාරය කරන්න'],
          why: 'Sheet View එකක් වෙනස් කරන්නේ ඔබ දකින දේ පමණි; data සහ අනෙක් අයගේ views එලෙසම පවතී.',
        },
        {
          q: 'මින් කුමක් සඳහා තවමත් Excel desktop අවශ්‍යද?',
          options: ['XLOOKUP සහ FILTER', 'PivotTables මත slicers', 'Goal Seek සහ Scenario Manager (What-If Analysis)'],
          why: 'Goal Seek වැනි What-If මෙවලම් desktop විශේෂාංග වේ. ඒවා අවශ්‍ය විට file එක desktop app එකේ විවෘත කරන්න (Editing › Open in Desktop App).',
        },
      ],
    },
  },
  msgs: {
    ...ADV_MSGS,
    'Record a script on the Report sheet (Automate › Record Actions).': 'Report sheet එකේ script එකක් record කරන්න (Automate › Record Actions).',
    'The script should sort by Qty, largest first. Record again.': 'Script එක Qty අනුව, විශාලතම මුලින් sort කළ යුතුයි. නැවත record කරන්න.',
    'The script should also type in B1. Record again.': 'Script එක B1 හි ද type කළ යුතුයි. නැවත record කරන්න.',
    'Record the script first.': 'මුලින්ම script එක record කරන්න.',
    'Change a quantity in C5:C9 after recording.': 'Record කළ පසු C5:C9 හි quantity එකක් වෙනස් කරන්න.',
    'The report should be sorted by Qty, largest first. Run the script again.': 'වාර්තාව Qty අනුව, විශාලතම මුලින් sort වී තිබිය යුතුයි. Script එක නැවත run කරන්න.',
    '{0} is still locked. Unlock B2:B4 first.': '{0} තවමත් locked ය. මුලින්ම B2:B4 unlock කරන්න.',
    'B6 holds a formula and should stay locked.': 'B6 හි formula එකක් ඇති නිසා එය locked ලෙසම තිබිය යුතුයි.',
    'Now protect the sheet: Review › Protect Sheet.': 'දැන් sheet එක ආරක්ෂා කරන්න: Review › Protect Sheet.',
  },
};

export default a5;
