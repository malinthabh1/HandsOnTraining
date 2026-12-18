import type { ModuleSi } from '../course';
import { PBI_MSGS } from './pbi-msgs';

const b5: ModuleSi = {
  title: 'Visualise කිරීම',
  tagline: 'නිවැරදි visual එක, පැහැදිලි pages සහ පහසු filtering',
  learn: [
    {
      title: 'නිවැරදි visual එක තෝරන්න',
      table: {
        head: ['ප්‍රශ්නය', 'Visual', 'උදාහරණය'],
        rows: [
          ['එක අංකයකින් අප කොහොමද?', 'Card / KPI', 'Output 57,650 · target එකෙන් 99.4%'],
          ['දේවල් සැසඳෙන්නේ කෙසේද?', 'Bar හෝ column chart', 'Line අනුව output'],
          ['කාලයත් සමඟ එය වෙනස් වන්නේ කෙසේද?', 'Line chart', 'සතිය අනුව efficiency'],
          ['මුළු එකතුව සෑදී ඇත්තේ කුමකින්ද?', 'Stacked bar (හෝ donut, අඩුවෙන්)', 'වර්ගය අනුව defects'],
          ['නිශ්චිත අංක මොනවාද?', 'Table හෝ matrix', 'Totals සමඟ line × සතිය'],
        ],
      },
      tip: 'Gallery එකෙන් නොව ප්‍රශ්නයෙන් අරඹන්න. 3D, සෑම දෙයකටම gauges, සහ ස්ථානය වැදගත් නොවේ නම් maps වළක්වන්න.',
    },
    {
      title: 'Visual එකක් සාදා format කරන්න',
      body: [
        '1. Canvas එකේ හිස් තැනක් click කර, ඉන්පසු **Visualizations** හි visual එකක් click කරන්න.',
        '2. Fields දමන්න: **Data** pane එකේ ඒවා tick කරන්න, නැත්නම් canvas එක මතට හෝ wells (Y-axis, X-axis…) තුළට drag කරන්න.',
        '3. Sort කරන්න: **More options (…) › Sort axis**.',
        '4. Format කරන්න: එය පෙන්වන දේ කියන title එකක්, gridlines වෙනුවට data labels, එක වර්ණයක්. අඩු වූ තරමට හොඳයි.',
      ],
    },
    {
      title: 'Slicers, filters සහ interactions',
      body: [
        '**Slicers** viewers සඳහා page එක මත ඇත: date, plant, line. ඒවා කිහිපයක් පමණක්, පැහැදිලිව තබන්න.',
        '**Filters** pane එක visual එකක්, page එකක් හෝ සියලු pages filter කරයි. **Bar එකක් click කරන්න**, අනෙක් visuals එයට filter වේ (cross-filtering); **Format › Edit interactions** එය පාලනය කරයි.',
        '**View › Sync slicers** මගින් date slicer එකක් සෑම page එකකම එකම ලෙස තබයි.',
        '**Drill down** plant › line › සතිය › දිනය ලෙස යයි; **drill through** විස්තර page එකකට පනී; **tooltips** hover කරන විට සන්දර්භය එක් කරයි.',
      ],
    },
    {
      title: 'පැහැදිලි page එකක් සැලසුම් කරන්න',
      body: [
        'වඩාත්ම වැදගත් අංක ඉහළ වමේ. මුලින් overview එක, විස්තර පහළින් හෝ වෙනත් page එකක.',
        'එකම වර්ණ සෑම තැනකම එකම දේ අදහස් කරයි. අවධානය අවශ්‍ය දේ පමණක් ඉස්මතු කරන්න.',
        'Page එක පෙන්වන දේ කියන title එකක්. සමාගමේ theme එක භාවිත කරන්න: **View › Themes**.',
      ],
    },
  ],
  tasks: {
    cards: {
      title: 'KPI cards හතරක්',
      steps: [
        'Visualizations හි **Card** click කර, ඉන්පසු Data pane එකේ **Total Output** tick කරන්න (calculator icon එක).',
        'Canvas එකේ හිස් තැනක් click කර **% of Target**, **Efficiency** සහ **Downtime h** සඳහා නැවත කරන්න.',
        'Cards page එකේ ඉහළින් පේළියට තබන්න.',
      ],
      hints: ['Visual එකක් select කර ඇති විට, field එකක් tick කිරීමෙන් එය එම visual එකට එක් කරයි. අලුත් එකක් ආරම්භ කිරීමට මුලින් හිස් canvas එක click කරන්න.', 'Pieces column එක නොව measures භාවිත කරන්න: measures ඒවායේ format එක රැගෙන යයි.'],
      success: 'ප්‍රධාන අංක, ඉහළ වමේ, සැම මුලින්ම කියවන තැන.',
    },
    bar: {
      title: 'Line අනුව output පෙන්වන bar chart එකක්',
      steps: ['හිස් තැනක් click කර, ඉන්පසු **Clustered bar chart**.', 'Line table එකේ **Line** tick කරන්න (එය Y-axis වෙත යයි) සහ **Total Output** (X-axis).', 'පහළ දකුණේ ඇති handle එකෙන් එහි ප්‍රමාණය වෙනස් කරන්න.'],
      hints: ['නැත්නම් Line, Y-axis well එකට සහ Total Output, X-axis well එකට drag කරන්න.'],
      success: 'Line එකකට එක bar එක බැගින්.',
    },
    sort: {
      title: 'විශාලතම bar එක මුලින් එන සේ sort කරන්න',
      steps: ['Bar chart එක මතට mouse එක ගෙන ගොස් **More options (…)** click කරන්න.', '**Sort axis › Total Output** තෝරා, ඉන්පසු **Sort descending**.'],
      hints: ['… button එක visual එකේ ඉහළ දකුණේ ඇත.'],
      success: 'L03 ඉහළින්, L02 පහළින්: ශ්‍රේණිගත කිරීම බැලූ බැල්මටම පැහැදිලියි.',
    },
    format: {
      title: 'පැහැදිලි title එකක් සහ data labels දෙන්න',
      steps: ['Bar chart එක select කර Visualizations හි **Format visual** විවෘත කරන්න.', '`Output by line` title එක type කරන්න.', '**Data labels** on කරන්න.'],
      hints: ['ස්වයංක්‍රීය title එක “Total Output by Line” ද ක්‍රියා කරයි, නමුත් ඔබේම කෙටි title එකක් වඩා හොඳින් කියවේ.'],
      success: 'Gridlines වෙනුවට data labels: viewers නිශ්චිත අංකය කියවයි.',
    },
    line: {
      title: 'සතිය අනුව efficiency පෙන්වන line chart එකක්',
      steps: ['හිස් තැනක් click කර, ඉන්පසු **Line chart**.', 'Date table එකේ **Week** (X-axis) සහ **Efficiency** (Y-axis) tick කරන්න.'],
      hints: ['Week පැමිණෙන්නේ Date table එකෙන්, එබැවින් සෑම fact table එකකටම එය භාවිත කළ හැක.', 'Week වැරදි well එකට ගියහොත්, එය X-axis වෙත drag කරන්න.'],
      success: 'Efficiency සතිය 45 සිට සතිය 48 දක්වා ඉහළ යයි.',
    },
    slicer: {
      title: 'Line slicer එකක් එක් කර උත්සාහ කරන්න',
      steps: ['හිස් තැනක් click කර, ඉන්පසු **Slicer**, සහ Line table එකේ **Line** tick කරන්න.', 'Slicer එකේ **L02** tick කරන්න: සෑම visual එකක්ම L02 ට filter වේ.', 'Bar chart එකේ bar එකක්ද click කරන්න: අනෙක් visuals එම line එකට filter වේ.'],
      hints: ['Clear selections මගින් නැවත සියලු lines වෙත යයි.', 'Cross-filtering නැවැත්වීමට එම bar එකම නැවත click කරන්න.'],
      success: 'Slicers සහ cross-filtering මගින් viewers හට report එක වෙනස් නොකර ගවේෂණය කළ හැක.',
    },
    theme: {
      title: 'Theme එකක් යොදන්න',
      steps: ['**View** tab එක විවෘත කර **Default** හැර වෙනත් theme එකක් තෝරන්න.'],
      hints: ['ඔබේ සමාගමේදී, සෑම report එකක්ම එක සමාන ලෙස පෙනෙන සේ සමාගමේ theme එක භාවිත කරන්න.'],
      success: 'එක theme එකක් සෑම visual එකකටම එකම fonts සහ වර්ණ ලබා දෙයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: නිවැරදි visual එක තෝරන්න',
      steps: ['ප්‍රශ්න හතරට පිළිතුරු දෙන්න.'],
      hints: ['ප්‍රශ්නයෙන් අරඹන්න.'],
      success: 'Slicers කිහිපයක් සහිත පිරිසිදු page එකක KPIs, trend එකක් සහ breakdown එකක්.',
      quiz: [
        {
          q: 'නොවැම්බර් මාසය පුරා efficiency වෙනස් වන්නේ කෙසේද?',
          options: ['Line chart', 'Donut chart', 'Card'],
          why: 'කාලයත් සමඟ වෙනස් වන ඕනෑම දෙයක් line chart එකකි.',
        },
        {
          q: 'වැඩිම නිෂ්පාදනය කළේ කුමන line එකද?',
          options: ['Pie chart', 'විශාලතම එක මුලින් sort කළ bar chart', 'Table'],
          why: 'Bars මගින් categories සසඳයි. Sort කළ විට පිළිතුර ඉහළම bar එකයි.',
        },
        {
          q: 'මේ මාසයේ output අතින් අප කොහොමද: එක අංකයකින්?',
          options: ['Card', 'Line chart', 'Map'],
          why: 'ප්‍රධාන අංකය සඳහා card එකක් (හෝ KPI).',
        },
        {
          q: 'Donut chart එකක් හොඳ තේරීමක් වන්නේ කවදාද?',
          options: ['Categories බොහොමයක් ඇති සැමවිටම', 'අඩුවෙන්, කොටස් දෙකක් හෝ තුනක් සමඟ', 'කාලයත් සමඟ trends සඳහා'],
          why: 'සම්පූර්ණයක කොටස් stacked bar එකක් ලෙස කියවීමට පහසුයි. Pies සහ donuts කොටස් දෙක තුනකට සීමා කරන්න.',
        },
      ],
    },
  },
  msgs: PBI_MSGS,
};

export default b5;
