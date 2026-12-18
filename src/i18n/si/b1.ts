import type { ModuleSi } from '../course';
import { PBI_MSGS } from './pbi-msgs';

const b1: ModuleSi = {
  title: 'ආරම්භ කිරීම',
  tagline: 'Power BI Desktop සහ service එක, licences සහ report එකක් සැලසුම් කිරීම',
  learn: [
    {
      title: 'Report එකක් හැදෙන්නේ කෙසේද',
      body: [
        'සෑම report එකක්ම එකම පියවර අනුගමනය කරයි: **get data**, Power Query හි **transform** කිරීම, **model** කිරීම, DAX මගින් **calculate** කිරීම, **visualise** කිරීම, ඉන්පසු **publish කර share** කිරීම.',
        'පළමු පියවර පහ සිදු වන්නේ නොමිලේ ලැබෙන Windows app එකක් වන **Power BI Desktop** හිය. Publish කිරීම සහ බෙදා ගැනීම **Power BI service** (app.powerbi.com) හි සිදු වේ. Viewers හට Teams හෝ **Power BI Mobile** ද භාවිත කළ හැක.',
      ],
      tip: 'මේ පාඨමාලාව මුළුල්ලේම එක උදාහරණයක් භාවිත කරයි: ඇඟලුම් කම්හලක line, style සහ දිනය අනුව 2026 නොවැම්බර් output.',
    },
    {
      title: 'Power BI Desktop එක බැල්මකින්',
      body: [
        '**Ribbon** එක: Get data, Transform data, New measure, Publish.',
        'වම් පැත්තේ **views**: **Report** (canvas එක), **Table** (data), **Model** (tables සහ relationships) සහ **DAX query**.',
        '**Canvas** එක යනු report page එකයි. **Pages** යනු Excel හි sheets මෙන් පහළින් ඇති tabs ය.',
        'දකුණු පැත්තේ: **Filters**, **Visualizations** (visual එකක් තෝරන්න, fields එක් කරන්න, format කරන්න) සහ **Data** (සෑම table, column සහ measure එකක්ම).',
      ],
    },
    {
      title: 'Desktop, service සහ licences',
      table: {
        head: ['Licence', 'ඔබට කළ හැකි දේ', 'හොඳ වන්නේ'],
        rows: [
          ['Free', 'Desktop භාවිත කිරීම; ඔබටම පමණක් My workspace වෙත publish කිරීම', 'ඉගෙනීම සහ පුද්ගලික විශ්ලේෂණය'],
          ['Pro', 'Team workspaces වෙත publish කිරීම සහ අනෙක් Pro users සමඟ බෙදා ගැනීම', 'බොහෝ report builders'],
          ['Premium Per User', 'Pro විශේෂාංග සමඟ විශාල models සහ වැඩි refreshes', 'බර models'],
          ['Fabric / Premium capacity', 'එයින් බෙදා ගන්නා දේ Free users හට බැලිය හැක', 'බොහෝ viewers සමඟ බෙදා ගැනීම'],
        ],
      },
      tip: 'සරල නීතිය: report එකක් බෙදා ගැනීමට ඔබටත් එය බලන අයටත් Pro අවශ්‍යයි, workspace එක Fabric හෝ Premium capacity එකක නොමැති නම්.',
    },
    {
      title: 'හදන්න පෙර සැලසුම් කරන්න',
      body: [
        '**එය කාටද?** Floor එකේ supervisors කියවන්නේ review එකක managers ට වඩා වෙනස් ලෙසයි.',
        '**එයින් පිළිතුරු දිය යුතු ප්‍රශ්න මොනවාද?** “අද target එකට පසුපසින් ඇත්තේ කුමන line එකද?”, “සියල්ල පෙන්වන්න” නොවේ.',
        '**එය ඔප්පු කරන අංක මොනවාද?** Output, target, % of target, efficiency: සැමට එකම අර්ථ දැක්වීමකින්.',
        '**Data ඇත්තේ කොහේද?** Files, SharePoint lists, database එකක්. එහි අයිතිකරු කවුද සහ එය කොපමණ වාරයක් වෙනස් වේද.',
        'Page එක කඩදාසියක අඳින්න: ඉහළින් KPIs, trend එකක්, breakdown එකක්, පහළින් විස්තර.',
      ],
    },
  ],
  tasks: {
    views: {
      title: 'Table සහ Model views වෙත යන්න',
      steps: ['වම් පැත්තේ **Table view** icon එක click කරන්න (දෙවැන්න).', 'ඉන්පසු **Model view** icon එක (තුන්වැන්න).', 'නැවත **Report view** වෙත යන්න (පළමුවැන්න).'],
      hints: ['View icons window එකේ වම් කෙළවර දිගේ පහළට ඇත.', 'නම බැලීමට icon එකක් මතට mouse එක ගෙන යන්න.'],
      success: 'Pages හදන්න Report, data පරීක්ෂා කරන්න Table, relationships සඳහා Model, formulas පරීක්ෂා කරන්න DAX query.',
    },
    table: {
      title: 'Table view හි අගයක් සොයන්න',
      steps: ['**Table view** විවෘත කරන්න.', '**Data** pane එකේ **Style** table එක click කරන්න.', 'ST-221 සොයා ප්‍රශ්නයට පිළිතුරු දෙන්න.'],
      hints: ['Table view හි පෙන්වීමට Data pane එකේ table එකක නම click කරන්න.', 'SAM යනු Style table එකේ අවසන් column එකයි.'],
      success: 'Model එකේ ඇත්තටම ඇති දේ පරීක්ෂා කිරීමට ඉක්මන්ම මාර්ගය Table view ය.',
      quiz: [
        {
          q: 'Table view හි Style table එක විවෘත කරන්න. ST-221 style එකේ SAM (standard minutes) කීයද?',
          options: ['24', '26.5', '22'],
          why: 'ST-221 එක piece එකකට standard minutes 26.5 ක් ගනී. Power Query මගින් පිරිසිදු කළ පසු model එකේ ඇති data Table view පෙන්වයි.',
        },
      ],
    },
    page: {
      title: 'By line නමින් page එකක් එක් කරන්න',
      steps: ['Report view හි, පහළ page tabs අසල ඇති **+** click කරන්න (නැත්නම් Insert › New page).', 'අලුත් tab එක double-click කර `By line` type කර, ඉන්පසු [[Enter]] ඔබන්න.'],
      hints: ['Page tabs ක්‍රියා කරන්නේ Excel හි sheet tabs මෙන්ය.', 'Tab එකක් නම් කිරීමට එය double-click කරන්න.'],
      success: 'ප්‍රශ්නයකට එක page එකක්: මුලින් overview එක, විස්තර වෙනත් pages වල.',
    },
    licences: {
      title: 'ඉක්මන් පරීක්ෂාව: licences',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Free යනු හදන්න සහ පුද්ගලික භාවිතයට; Pro යනු බෙදා ගැනීමට.'],
      success: 'විශාල audience එකකට report එකක් පොරොන්දු වීමට පෙර ඔබට ඇති licences මොනවාදැයි IT සමඟ පරීක්ෂා කරන්න.',
      quiz: [
        {
          q: 'ඔබ Free licence එකක් සමඟ Power BI Desktop හි report එකක් හදයි. ඔබට එයින් කළ හැක්කේ කුමක්ද?',
          options: ['මුළු කණ්ඩායම සමඟම බෙදා ගැනීම', 'ඔබටම My workspace වෙත publish කිරීම', 'Team workspace එකකට publish කිරීම'],
          why: 'Free මගින් Desktop හි හදන්නත් ඔබටම My workspace වෙත publish කරන්නත් පුළුවන්. බෙදා ගැනීමට Pro අවශ්‍යයි.',
        },
        {
          q: 'ඔබට Pro ඇති අතර සාමාන්‍ය team workspace එකකින් report එකක් බෙදා ගනී. තවත් කාටද Pro අවශ්‍ය වන්නේ?',
          options: ['කිසිවෙකුට නැත', 'Workspace එකේ Admins ට පමණයි', 'එය බලන සැමටම'],
          why: 'ඔබටත් බලන අයටත් Pro අවශ්‍යයි, workspace එක Fabric (F64+) හෝ Premium capacity එකක නොමැති නම්; එහිදී free users හට බැලිය හැක.',
        },
      ],
    },
    plan: {
      title: 'ඉක්මන් පරීක්ෂාව: හදන්න පෙර සැලසුම් කරන්න',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['ආරම්භකයන්ගේ වඩාත් පොදු වැරැද්ද නම් යමක් හොඳට පෙනෙන තුරු fields drag කිරීමයි.'],
      success: 'Audience, ප්‍රශ්න, අංක, data: ඉන්පසු sketch කරන්න.',
      quiz: [
        {
          q: 'Report එකක් සැලසුම් කරන විට මුලින්ම එන්නේ කුමක්ද?',
          options: ['Gallery එකෙන් visuals තෝරා ගැනීම', 'එය කාටද සහ එයින් පිළිතුරු දිය යුතු ප්‍රශ්න', 'සොයාගත හැකි සෑම table එකක්ම import කිරීම'],
          why: 'මුලින් audience සහ ප්‍රශ්න, ඉන්පසු අංක ගැන එකඟ වන්න, ඉන්පසු data සොයන්න. හදන්න පෙර page එක sketch කරන්න.',
        },
        {
          q: 'Report එකකින් පිළිතුරු දිය යුතු හොඳ ප්‍රශ්නයක් කුමක්ද?',
          options: ['“Production ගැන සියල්ල පෙන්වන්න”', '“අද target එකට පසුපසින් ඇත්තේ කුමන line එකද?”', '“සියලු වර්ණ භාවිත කරන්න”'],
          why: 'නිශ්චිත ප්‍රශ්නයක් page එකට අවශ්‍ය අංක සහ visuals මොනවාදැයි කියයි.',
        },
      ],
    },
    save: {
      title: 'File එක SharePoint එකට save කරන්න',
      steps: ['**File › Save as** විවෘත කරන්න.', '`Production Overview` නම තබාගෙන **SharePoint – Production team site** තෝරන්න.', '**Save** click කරන්න.'],
      hints: ['File එක දැන් ඇත්තේ මේ PC එකේය: title bar එකේ එසේ කියයි.', 'SharePoint හෝ OneDrive හි ඇති file එකක් කණ්ඩායමට සොයාගත හැකි අතර, publish කළ report එකට එයින් refresh විය හැක.'],
      success: 'SharePoint එකට save කළා: වෙන කිසිවෙකුට ළඟා විය නොහැකි ඔබේ laptop එකේ නොවේ.',
    },
  },
  msgs: PBI_MSGS,
};

export default b1;
