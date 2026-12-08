import type { ModuleSi } from '../course';
import { WORD_MSGS } from './word-msgs';

const w4: ModuleSi = {
  title: 'Tables, pictures සහ layout',
  tagline: 'ව්‍යුහය, දෘශ්‍ය අංග සහ නිවැරදිව print වන පිටුවක්',
  learn: [
    {
      title: 'Tables',
      body: [
        '**Insert › Table**, ඉන්පසු columns × rows සඳහා grid එක මතින් අදින්න. **Tab** ඊළඟ cell එකට යයි; අවසාන cell එකේ Tab, row එකක් එක් කරයි.',
        '**Table Design**: **Header Row** tick කර, style එකක් තෝරන්න. **Table Layout**: rows සහ columns ඇතුළු කිරීම හෝ මැකීම, දිගු tables සඳහා **Repeat Header Rows**.',
        'ඉලක්කම් පෙළට සිටින සේ numbers දකුණට align කරන්න.',
      ],
      tip: 'Word for the web ට text, table එකක් බවට පරිවර්තනය කළ නොහැක: මුලින් table එක ඇතුළු කර, ඉන්පසු type හෝ paste කරන්න.',
    },
    {
      title: 'Pictures සහ icons',
      body: [
        '**Insert › Pictures**: This Device, Stock Images හෝ Online Pictures. **Icons**ද Insert යටතේ ඇත.',
        'පින්තූරය එහි අනුපාතය රඳවා ගන්නා සේ, කොනක ඇති handle එකකින් ප්‍රමාණය වෙනස් කරන්න.',
        'පින්තූරයක් අසල ඇති **Layout Options** button එක text ගලා යන ආකාරය තීරණය කරයි: **In Line with Text** අකුරක් මෙන් චලනය වේ (වාර්තා සඳහා ආරක්ෂිතම), **Square** text එකට වටේට ගලා යාමට ඉඩ දෙයි, **Top and Bottom** පින්තූරය තමන්ගේම පේළියක තබයි.',
        'සැමවිටම **Alt Text** එක් කරන්න (right-click › Alt Text): එය screen readers සඳහා පින්තූරය විස්තර කරයි.',
      ],
    },
    {
      title: 'Page setup',
      table: {
        head: ['Setting', 'තිබෙන තැන', 'භාවිතය'],
        rows: [
          ['Size', 'Layout › Size › A4', 'US templates බොහෝ විට Letter වෙත default වී නරක ලෙස print වේ'],
          ['Margins', 'Layout › Margins › Normal', '2.54 cm බොහෝ documents වලට ගැළපේ'],
          ['Orientation', 'Layout › Orientation', 'Text සඳහා Portrait; පළල tables සඳහා Landscape'],
          ['Page break', 'Ctrl + Enter', 'පිරිසිදුව අලුත් පිටුවක්, Enter-Enter-Enter නැත'],
        ],
      },
      tip: 'Portrait document එකක එක් landscape පිටුවකට section break එකක් අවශ්‍යයි: desktop app එකේ පමණි.',
    },
    {
      title: 'Headers, footers සහ contents',
      body: [
        '**Insert › Header** හෝ **Footer**, නැත්නම් ඉහළ හෝ පහළ margin එක double-click කරන්න. ආපසු යාමට Esc ඔබන්න හෝ පිටුව double-click කරන්න.',
        '**Insert › Page Number › Page X of Y** මගින් footer එකට page numbers දමයි: ඒවා තමන්වම update වේ.',
        '**References › Table of Contents** ඔබේ Heading styles වලින් contents ගොඩනගයි. Headings වෙනස් කළ පසු: **References › Update Table** (හෝ contents එකේ ඇති Update Table button එක).',
        'එම කොටසට යාමට entry එකක් Ctrl + click කරන්න.',
      ],
    },
  ],
  tasks: {
    table: {
      title: 'Output table එක ගොඩනගන්න',
      steps: [
        '**Output by line** හි figures වලට යටින් ඇති හිස් පේළිය තුළ click කරන්න.',
        '**Insert › Table**, columns 4 × rows 6.',
        'Headings `Line`, `Output`, `Target`, `% of target` type කර, ඉන්පසු ඉහළ figures වලින් lines පහ type කරන්න. Cells අතර යාමට [[Tab]] ඔබන්න.',
        '**Table Design** හි **Header Row** tick කර තබන්න. Number cells select කර **Align Right**.',
      ],
      hints: [
        'Figures හි ඇති දේ හරියටම type කරන්න: L01, 12,170, 12,000, 101.4% ආදී ලෙස.',
        '12,170 සිට අවසාන % දක්වා ඇදීමෙන් number cells select කර, ඉන්පසු Table Layout › Align Right (හෝ Ctrl + R).',
      ],
      success: 'සැබෑ table එකක්: columns පෙළට සිටින අතර screen readers, header row එක කියවයි.',
    },
    picture: {
      title: 'Alt text සහිත පින්තූරයක් එක් කරන්න',
      steps: [
        'හිස් paragraph එකක් තුළ click කර, ඉන්පසු **Insert › Pictures › Stock Images** (හෝ **Insert › Icons**) සහ එකක් ඇතුළු කරන්න.',
        'පින්තූරය select කර තිබියදී, **Layout Options** (⊞) හෝ **Picture Format › Wrap Text** භාවිත කර **In Line with Text** තෝරන්න.',
        '**Picture Format › Alt Text**: පින්තූරය වචන කිහිපයකින් විස්තර කරන්න.',
      ],
      hints: ['පින්තූරය select කිරීමට එය click කරන්න: Picture Format tab එක පෙනේ.', '“Bar chart of output by line for November” වැනි alt text.'],
      success: 'Text සමඟ පෙළට සහ විස්තර කර ඇත: එය වාර්තාව සමඟ චලනය වන අතර screen readers ට එය කියවිය හැක.',
    },
    page: {
      title: 'Normal margins සහිත A4',
      steps: ['Document එක ආවේ US template එකකිනි. **Layout › Size › A4** සකසන්න.', '**Layout › Margins › Normal** සකසන්න.', '**Portrait** තබන්න.'],
      hints: ['දෙකම Layout tab එකේ, Page Setup group එකේ ඇත.'],
      success: 'එය අපේ A4 කඩදාසියේ නිවැරදිව print වේ.',
    },
    hf: {
      title: 'Header සහ page numbers',
      steps: [
        'ඉහළ margin එක double-click කර (හෝ **Insert › Header**) `Line Output Report – Nov 2026` type කරන්න.',
        '**Insert › Page Number › Page X of Y (Bottom)**.',
        '**Close Header and Footer** click කරන්න (හෝ Esc ඔබන්න).',
      ],
      hints: ['Header එක යනු text එකට ඉහළින් ඇති අළු පැහැති ප්‍රදේශයයි.', 'පිටු එක් වන විට Page X of Y තමන්වම update වේ.'],
      success: 'Print කළ සෑම පිටුවක්ම දැන් එය කුමක්ද සහ එය අයත් තැන කියයි.',
    },
    toc: {
      title: 'Update වී පවතින contents පිටුවක්',
      steps: [
        'මාතෘකාවට යටින් ඇති පේළියේ (“Prepared for…”) අවසානයේ click කර, ඉන්පසු **References › Table of Contents › Automatic Table**.',
        'Heading එකක් නැවත නම් කරන්න: උදාහරණයක් ලෙස **Sign-off**, `Approval` ලෙස වෙනස් කරන්න.',
        '**References › Update Table** click කර (හෝ contents එකේ Update Table) අලුත් නම පෙනෙන බව පරීක්ෂා කරන්න.',
      ],
      hints: ['Contents ලැයිස්තු කරන්නේ Heading styles සහිත paragraphs පමණි.', 'එම කොටසට යාමට entry එකක් Ctrl + click කරන්න.'],
      success: 'Contents, headings අනුගමනය කරයි: එක් click එකකින් ඒවා නිවැරදිව තබයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: layout',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['යමෙක් ඉහළින් text එක් කළ විට කුමක් සිදු වේද යන්න ගැන සිතන්න.'],
      success: 'නිවැරදිව කළ tables, pictures සහ page setup නිවැරදිව print වේ.',
      quiz: [
        {
          q: 'US template එකකින් ආ document එකක් ඔබේ කාර්යාල printer එකේ පහළ කොටස කැපී print වේ. පළමුව පරීක්ෂා කළ යුත්තේ කුමක්ද?',
          options: ['Font size එක', 'Layout › Size: Letter වෙනුවට A4', 'Printer එකේ තීන්ත'],
          why: 'බොහෝ templates, US Letter වෙත default වේ. අපි print කරන්නේ A4 මතයි.',
        },
        {
          q: 'වාර්තාවක වඩාත්ම පුරෝකථනය කළ හැකි picture layout එක කුමක්ද?',
          options: ['In Line with Text: එය අකුරක් මෙන් text සමඟ චලනය වේ', 'Square: text එය වටා ගලා යයි', 'Behind Text'],
          why: 'ඉහළ text වෙනස් වන විට in line පින්තූර ඔබ තැබූ තැනම පවතී.',
        },
        {
          q: 'Table එකක් පිටු දෙකක් පුරා දිවෙයි. පිටුව 2 හි column headings පාඨකයන්ට පෙනෙන්නේ කෙසේද?',
          options: ['Header row එක පිටුව 2 ට copy කරන්න', 'Table Layout › Repeat Header Rows', 'Table එකට පෙර Ctrl + Enter ඔබන්න'],
          why: 'Repeat Header Rows, table එක ඇති සෑම පිටුවකම ඉහළින් header row එක පෙන්වන අතර, table එක චලනය වුවත් එය එහි තබයි.',
        },
      ],
    },
  },
  msgs: WORD_MSGS,
};

export default w4;
