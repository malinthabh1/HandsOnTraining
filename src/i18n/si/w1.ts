import type { ModuleSi } from '../course';
import { WORD_MSGS } from './word-msgs';

const w1: ModuleSi = {
  title: 'ආරම්භ කිරීම',
  tagline: 'Word කවුළුව, OneDrive වෙත save කිරීම, document එක තුළ ගමන් කිරීම සහ text select කිරීම',
  learn: [
    {
      title: 'Word කවුළුව',
      body: [
        '**AutoSave සහ file නම** ඉහළ වම් පැත්තේ ඇත. File එක OneDrive හෝ SharePoint හි ඇති සෑම විටම AutoSave on ය: සෑම වෙනසක්ම save වේ.',
        '**Search** box එක (Alt + Q) ඕනෑම command එකක් සොයා දෙයි: tabs අතර සොයනවා වෙනුවට “page numbers” හෝ “word count” type කරන්න.',
        '**Ribbon** එක commands, tabs වලට කාණ්ඩ කරයි. දිනපතා අවශ්‍ය බොහෝ දේ **Home** හි ඇත.',
        'පහළ ඇති **status bar** එක ඔබ සිටින පිටුව සහ word count එක පෙන්වයි. විස්තර සඳහා word count එක click කරන්න.',
      ],
      tip: 'මේ පුහුණුව Word for the web මෙන් වැඩ කරයි. පාඨමාලාවේ සියල්ල Word desktop app එකේද වැඩ කරයි.',
    },
    {
      title: 'සෑදීම, save කිරීම සහ නම් කිරීම',
      body: [
        '**File › New › Blank document**, නැත්නම් කාලය ඉතිරි කර ගැනීමට template එකක් තෝරන්න.',
        '**OneDrive** හෝ SharePoint වෙත save කරන්න: AutoSave on වන අතර version history ඔබව ආරක්ෂා කරයි.',
        'කුමක්ද සහ කවදාද යන්න පැහැදිලිව නම් කරන්න: “Document1” නොව, “Line Output Report – Nov 2026”.',
      ],
      table: {
        head: ['වර්ගය', 'භාවිත කරන්නේ'],
        rows: [
          ['.docx', 'සාමාන්‍ය Word document: දිගටම edit කිරීමට'],
          ['.pdf', 'යැවීමට, print කිරීමට, upload කිරීමට read-only පිටපතක්'],
          ['.dotx', 'අලුත් documents ආරම්භ කරන template එකක්'],
          ['.doc', 'පැරණි Word 97–2003 format: අලුත් files සඳහා එපා'],
        ],
      },
    },
    {
      title: 'Document එක තුළ ගමන් කිරීම',
      keys: ['Document එකේ ආරම්භය', 'Document එකේ අවසානය', 'වචනයක් වමට / දකුණට', 'පේළියේ ආරම්භය / අවසානය', 'ගමන් කරන අතරම select කරන්න (ඕනෑම ඊතලයක්)', 'සියල්ල select කරන්න'],
    },
    {
      title: 'Mouse එකෙන් select කිරීම',
      body: ['මුලින් select කරන්න, ඉන්පසු format කරන්න. Select කිරීමට ඉක්මන්ම ක්‍රම මේවායි:'],
      table: {
        head: ['මෙය කරන්න', 'Select වන්නේ'],
        rows: [
          ['වචනයක් double-click කරන්න', 'වචනය'],
          ['වම් margin එකේ click කරන්න', 'පේළිය'],
          ['වාක්‍යයක් තුළ Ctrl + click', 'වාක්‍යය'],
          ['Triple-click', 'Paragraph එක'],
          ['Click කර, ඉන්පසු Shift + click', 'ඒ අතර ඇති සියල්ල'],
        ],
      },
    },
  ],
  tasks: {
    save: {
      title: 'පැහැදිලි නමකින් OneDrive වෙත save කරන්න',
      steps: [
        '**File › Save As** විවෘත කරන්න (හෝ ඉහළ වම් පැත්තේ AutoSave click කරන්න).',
        'File එක `Line Output Report – Nov 2026` ලෙස නම් කර **OneDrive** වෙත save කරන්න.',
        'Title bar එක පරීක්ෂා කරන්න: නම, “Saved to OneDrive” සහ **AutoSave On**.',
      ],
      hints: [
        'AutoSave on කළ හැක්කේ OneDrive හි ඇති file එකකට පමණයි: ඔබ මුලින්ම එය click කළොත් Word, Save As විවෘත කරයි.',
        'නම කුමක්ද (output report) සහ කවදාද (Nov හෝ 2026) යන්න කිව යුතුයි.',
      ],
      success: 'AutoSave on ය: සෑම වෙනසක්ම save වන අතර version history පෙර versions තබා ගනී.',
    },
    search: {
      title: 'Search මගින් command එකක් සොයන්න',
      steps: ['ඉහළ ඇති **Search** box එක click කරන්න (හෝ [[Alt + Q]] ඔබන්න).', '`word count` type කර ලැයිස්තුවෙන් **Word Count** තෝරන්න.', 'ඉලක්කම් කියවා, ඉන්පසු dialog එක වසන්න.'],
      hints: ['Search box එක ඇත්තේ title bar එකේ, file නමට දකුණින්.', 'Status bar එකේ word count එකද click කළ හැක: දෙකම උත්සාහ කරන්න.'],
      success: 'සොයාගත නොහැකි ඕනෑම command එකකට ඉක්මන්ම මාර්ගය Search ය.',
    },
    jump: {
      title: 'අවසානයට ගොස් ආපසු එන්න',
      steps: ['Document එකේ ඕනෑම තැනක click කරන්න.', 'අවසානයට යාමට [[Ctrl + End]] ඔබන්න.', 'ආරම්භයට ආපසු යාමට [[Ctrl + Home]] ඔබන්න.'],
      hints: ['Keys, document එකට යන සේ මුලින්ම පිටුව තුළ click කරන්න.', 'මුලින් End, ඉන්පසු Home ඔබන්න.'],
      success: 'Ctrl + Home සහ Ctrl + End සෑම දිගු document එකකම, Excel හිද වැඩ කරයි.',
    },
    select: {
      title: 'වචනයක්, පේළියක්, වාක්‍යයක් සහ paragraph එකක් select කරන්න',
      steps: [
        'ඕනෑම වචනයක් **double-click** කරන්න.',
        'පේළියක් අසල **වම් margin එකේ click කරන්න** (pointer එක ඊතලයක් බවට පත් වේ).',
        '**Ctrl** අල්ලාගෙන වාක්‍යයක් තුළ click කරන්න.',
        'Paragraph එකක් තුළ **triple-click** කරන්න.',
      ],
      hints: ['වම් margin එක යනු පිටුව තුළ, text එකට වමින් ඇති සුදු ඉඩයි.', 'Ctrl + click මගින් full stop එක දක්වා මුළු වාක්‍යයම select වේ.'],
      success: 'Select කරන්න, ඉන්පසු format කරන්න: මේ හතර එය ඉක්මන් කරයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: files සහ save කිරීම',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['PDF එකක් කියවීමටයි; .docx එකක් edit කිරීමටයි.'],
      success: 'Edit කිරීමට .docx එක OneDrive හි තබා, කියවීමට පමණක් අවශ්‍ය අයට PDF යවන්න.',
      quiz: [
        {
          q: 'නිම කළ වාර්තාව යන්නේ එය කියවා print කිරීමට පමණක් අවශ්‍ය පාරිභෝගිකයෙකු වෙතයි. ඔබ යවන්නේ කුමන file එකද?',
          options: ['.docx එක', '.pdf එකක්', '.dotx එකක්'],
          why: 'PDF එකක් සෑම උපාංගයකම එකම ලෙස පෙනෙන අතර අහම්බෙන් වෙනස් කළ නොහැක. .docx එක ඔබේ වැඩ කරන file එක ලෙස තබා ගන්න.',
        },
        {
          q: 'මිනිසුන් අලුත් documents ආරම්භ කරන template එක කුමන file වර්ගයද?',
          options: ['.dotx', '.docx', '.doc'],
          why: '.dotx යනු Word template එකකි. File › New එහි පිටපතක් විවෘත කරයි, එබැවින් template එක පිරිසිදුව පවතී.',
        },
        {
          q: 'AutoSave off ය, ඔබට එය on කළ නොහැක. ඇයි?',
          options: ['Document එකේ තවම headings නැත', 'File එක OneDrive හෝ SharePoint හි save කර නැත', 'AutoSave වැඩ කරන්නේ desktop app එකේ පමණයි'],
          why: 'AutoSave, browser එකේ සහ desktop එකේ, OneDrive හෝ SharePoint හි ඇති files සඳහා වැඩ කරයි. මුලින්ම file එක එහි save කරන්න.',
        },
      ],
    },
  },
  msgs: WORD_MSGS,
};

export default w1;
