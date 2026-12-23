import type { ModuleSi } from '../course';
import { PPTI_MSGS } from './ppti-msgs';

const pi2: ModuleSi = {
  title: 'උසස් design',
  tagline: 'අදහස කියන මාතෘකා, පැහැදිලි charts, නිවැරදි පෙළගැස්ම, එකතු කළ shapes, video',
  learn: [
    {
      title: 'සැමවිටම ක්‍රියා කරන design නීති',
      table: {
        head: ['නීතිය', 'එහි තේරුම'],
        rows: [
          ['Alignment', 'සෑම object එකක්ම යමක් සමඟ පෙළ ගැසේ'],
          ['Contrast', 'වැදගත් දේ පැහැදිලිව වෙනස් ලෙස පෙනේ'],
          ['Repetition', 'සෑම slide එකකම එකම වර්ණ, fonts සහ තැන්'],
          ['Proximity', 'සම්බන්ධ දේ එකිනෙකට ළඟින්'],
          ['White space', 'හිස් ඉඩ පණිවිඩය පැහැදිලි කරයි'],
          ['එක් පණිවිඩයක්', 'මාතෘකාව කියන්නේ විෂය නොව, අදහසයි'],
        ],
      },
      tip: '“L02 missed target by 9.5%” යන්න “Output by line” ට වඩා බොහෝ දේ කියයි.',
    },
    {
      title: 'දේවල් නිවැරදිව පෙළ ගස්වන්න',
      keys: ['Guides පෙන්වන්න හෝ සඟවන්න', 'Selection Pane: objects නම් කරන්න, සඟවන්න, අනුපිළිවෙළ වෙනස් කරන්න', 'Object එකක් copy කරන්න, නැත්නම් guide එකක් එක් කරන්න', 'තවත් පිටපතක්, එකම පරතරයෙන්', 'අංශක 15 පියවරවලින් කරකවන්න', 'Formatting copy කර paste කරන්න'],
      body: ['**Shape Format › Align** objects පෙළ ගස්වා පරතර සමාන කරයි. **Size & Position** නිශ්චිත සංඛ්‍යා ගනී.'],
    },
    {
      title: 'Merge Shapes',
      body: ['මුලින්ම **ඉතිරි විය යුතු** shape එක select කර, ඉන්පසු අනෙක [[Shift]] + click කරන්න. **Shape Format › Merge Shapes**.'],
      table: {
        head: ['Command', 'ප්‍රතිඵලය'],
        rows: [
          ['Union', 'දෙකෙන්ම එක් shape එකක්'],
          ['Combine', 'දෙකම, එකිනෙක වැසෙන තැන සිදුරක් සමඟ'],
          ['Fragment', 'සෑම කොටසක්ම වෙන වෙනම'],
          ['Intersect', 'දෙකටම පොදු කොටස පමණයි'],
          ['Subtract', 'පළමු shape එකෙන් දෙවැන්න අඩු කළ විට'],
        ],
      },
    },
    {
      title: 'අදහසක් කියන charts',
      body: [
        '1. Slide මාතෘකාව නිගමනය කියයි.',
        '2. පසුබිමට අළු, අදහසට එක් වර්ණයක්.',
        '3. Data labels, එවිට gridlines සහ axis ඉවත් කළ හැක.',
        '**Chart Design › Edit Data** සංඛ්‍යා වෙනස් කරයි. Excel එකෙන් link එකක් සමඟ chart එකක් paste කිරීමටද පුළුවන්.',
      ],
    },
    {
      title: 'පින්තූර සහ video',
      body: [
        'සියලු පින්තූර එකම අනුපාතයට හෝ හැඩයට crop කරන්න. භාණ්ඩවල ඡායාරූපවලට **Remove Background** හොඳින් ක්‍රියා කරයි.',
        '**Compress Pictures** විශාල file එකක් යැවිය හැකි තරමට කුඩා කරයි.',
        'Video එකකට: **Trim Video**, **Automatically** හෝ click කළ විට ආරම්භ කරන්න, මිනිසුන් කතා කරනවා නම් **captions** එක් කරන්න.',
      ],
    },
  ],
  tasks: {
    title: {
      title: 'අදහස කියන මාතෘකාවක් ලියන්න',
      steps: ['Slide 2 හි මාතෘකාව විෂයක් පමණයි: “Output by line”.', 'එය `L02 missed target by 9.5%` ලෙස වෙනස් කරන්න.'],
      hints: ['L02 එහි ඉලක්කයෙන් 90.5% ක් සෑදුවා. 100 − 90.5 = 9.5.'],
      success: 'Chart එක කියවීමට පෙර අදහස දැන ගනී.',
    },
    chart: {
      title: 'Bar chart එකක් ඇතුළු කරන්න',
      steps: ['Slide 2 හි text box එකේ සංඛ්‍යා ඇත. එහි click කර [[Ctrl + A]] සහ [[Ctrl + C]] ඔබන්න. ඉන්පසු එහි දාරය click කර [[Delete]] ඔබන්න.', '**Insert › Chart › Clustered Bar**.', '**Clear the sheet** click කර, **A1** cell එක click කර [[Ctrl + V]] ඔබන්න. Sheet එක වසන්න.'],
      hints: ['Type කිරීමටද පුළුවන්: L01 101.4, L02 90.5, L03 106.7, L04 96.9, L05 100.9.', 'Chart Design › Edit Data sheet එක නැවත විවෘත කරයි.'],
      success: 'සැබෑ chart එකක්: සංඛ්‍යාවක් වෙනස් කළ විට bar එක වෙනස් වේ.',
    },
    focus: {
      title: 'සියල්ලට අළු, අදහසට එක් වර්ණයක්',
      steps: [
        'Chart එක select කරන්න. **Format › Shape Fill**: අළු.',
        '**L02** bar එක සෙමින් දෙවරක් click කරන්න: පළමු click එක සියලු bars select කරයි, දෙවැන්න එය පමණක්. එය **තැඹිලි** පාට කරන්න.',
        '**Chart Design**: **Data Labels** on කරන්න, **Gridlines**, **Legend** සහ **Value Axis** off කරන්න.',
      ],
      hints: ['සියලු bars ද එක් bar එකක්ද select වී ඇතැයි Format tab එක කියයි.', 'Chart title එකද off කරන්න: slide මාතෘකාව එය කියයි.'],
      success: 'සියල්ලෝම මුලින්ම L02 දෙස බලති.',
    },
    align: {
      title: 'Cards තුනක් නිවැරදි පේළියක',
      steps: ['**The month in three numbers** හි guides පෙන්වීමට [[Alt + F9]] ඔබන්න.', 'Cards තුනම select කරන්න. **Size & Position**: height **5** cm, width **8** cm.', '**Arrange › Align Top**, ඉන්පසු **Arrange › Distribute Horizontally**.'],
      hints: ['Shift + click මගින් objects එකකට වඩා select කරයි.', 'Format pane එකේ සෑම සංඛ්‍යාවකටම පසු Enter ඔබන්න.'],
      success: 'නිශ්චිත ප්‍රමාණ සහ සමාන පරතර සන්සුන්ව, සැලසුම් කළ බවක් පෙන්වයි.',
    },
    names: {
      title: 'Cards නම් කරන්න',
      steps: ['**Selection Pane** සඳහා [[Alt + F10]] ඔබන්න.', 'සෑම නමක්ම double-click කරන්න: `!!KPI_Output` (57,650), `!!KPI_Target` (99.4%) සහ `!!KPI_Downtime` (6.5 h).'],
      hints: ['Pane එකේ ලකුණු වී ඇත්තේ කුමන නමදැයි බැලීමට card එකක් click කරන්න.', 'Exclamation marks දෙක Morph ට objects ගළපන ලෙස කියයි. එය ඊළඟ පාඩමේදී අවශ්‍ය වේ.'],
      success: 'හොඳ නම් animations සහ Morph බෙහෙවින් පහසු කරයි.',
    },
    merge: {
      title: 'Merge Shapes මගින් සිදුරක් කපන්න',
      steps: ['**A frame made of two shapes** හි මුලින්ම විශාල **rectangle** එක click කරන්න.', 'එය මත ඇති **circle** එක [[Shift]] + click කරන්න.', '**Shape Format › Merge Shapes › Subtract**.'],
      hints: ['අනුපිළිවෙළ වැදගත්. Circle එක ඉතිරි වුණොත්, Ctrl + Z ඔබා rectangle එකෙන් පටන් ගන්න.'],
      success: 'මූලික shapes දෙකකින් සෑදූ ඔබේම රාමුවක්.',
    },
    pictures: {
      title: 'එකම crop එක, කුඩා file එකක්',
      steps: ['**The team behind the numbers** හි පින්තූර තුනම select කරන්න. **Picture Format › Crop › Aspect Ratio › 1:1**.', '**Compress Pictures**: **Apply only to this picture** untick කර **Web (150 ppi)** තෝරන්න.'],
      hints: ['තුනටම එකම හැඩය ඇත්නම් Crop to Shape ද ක්‍රියා කරයි.'],
      success: 'පින්තූර එක් කට්ටලයක් ලෙස පෙනේ, file එක යැවිය හැකි තරමට කුඩායි.',
    },
    video: {
      title: 'කෙටි video එකක් එක් කරන්න',
      steps: ['**How we change over in 40 minutes** හි: **Insert › Video › Stock Videos**.', '**Playback › Trim Video**: **තත්පර 10** ක් හෝ අඩුවෙන් තබන්න.', 'Start: **Automatically**. ඉන්පසු **Insert Captions** click කරන්න.'],
      hints: ['Video එක select කළ විට Playback tab එක පෙනේ.', 'Trim Video හි end time එක 10 කරන්න.'],
      success: 'කෙටියි, ඉබේම ආරම්භ වේ, සැමට එය තේරුම් ගත හැක.',
    },
    quiz: {
      title: 'පරීක්ෂාව: design තේරීම්',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['පාඩමේ design නීති නැවත කියවන්න.'],
      success: 'අදහස මාතෘකාවේ කියන්න, එක් වර්ණයකින් පෙන්වන්න.',
      quiz: [
        { q: 'හොඳම slide මාතෘකාව කුමක්ද?', options: ['Output by line', 'November data', 'L02 missed target by 9.5%'], why: 'Chart එක පෙන්වන දේ එය කියයි, එබැවින් අදහස එක්වරම තේරේ.' },
        { q: 'ඔබ shapes දෙකකට Subtract භාවිත කරයි. ඉතිරි වන්නේ කුමක්ද?', options: ['ඔබ මුලින් select කළ එක', 'විශාල එක', 'ඉදිරියෙන් ඇති එක'], why: 'මුලින් select කළ shape එක ඉතිරි වී එහි formatting තබා ගනී.' },
      ],
    },
  },
  msgs: PPTI_MSGS,
};

export default pi2;
