import type { ModuleSi } from '../course';
import { WORD_MSGS } from './word-msgs';

const w3: ModuleSi = {
  title: 'Formatting සහ styles',
  tagline: 'Text සහ paragraph formatting, lists, සහ Word හි වැදගත්ම කුසලතාව: styles',
  learn: [
    {
      title: 'Text format කිරීම',
      keys: ['Bold, italic, underline', 'විශාල / කුඩා text', 'Case වෙනස් කිරීම: UPPER, lower, Title', 'Text formatting ඉවත් කිරීම'],
      body: [
        'Body text එක Calibri 11 වලින්. ප්‍රධාන වචන සඳහා bold, documents වල නම් සඳහා italic. Font colour එක එක් accent එකකට පමණයි. Highlight යනු කෙටුම්පත් සටහන් සඳහායි: යැවීමට පෙර එය ඉවත් කරන්න.',
      ],
      tip: 'සරලව තබන්න: එක් font එකක්, sizes දෙකක් හෝ තුනක්, එක් accent colour එකක්. අවධාරණයට bold භාවිත කරන්න, link එකක් මෙන් පෙනෙන underline නොවේ.',
    },
    {
      title: 'Paragraphs format කිරීම',
      body: ['Paragraph settings මුළු paragraph එකටම අදාළ වේ: එය තුළ click කළොත් ඇති. වමට align කිරීම කියවීමට පහසුමයි; මැදට align කරන්නේ මාතෘකා පමණි.'],
      table: {
        head: ['Setting', 'තිබෙන තැන', 'හොඳ default එක'],
        rows: [
          ['Line spacing', 'Home › Line Spacing', '1.0 – 1.15'],
          ['Space after', 'Layout › Spacing After, හෝ Line Spacing menu එක', 'Paragraphs වලට පසු 6 pt: හිස් පේළි නැත'],
          ['Indent', 'Home › Increase / Decrease Indent', 'Spaces හෝ tabs නොව, indents'],
        ],
      },
    },
    {
      title: 'Bullets සහ numbering',
      body: [
        '**Home › Bullets** හෝ **Numbering**, නැත්නම් `1.` හෝ `-` සහ space එකක් type කරන්න.',
        'Enter ඊළඟ අයිතමය එක් කරයි; දෙවරක් Enter list එක අවසන් කරයි. **Tab** අයිතමයක් එක් මට්ටමක් පහළට ගෙන යයි; **Shift + Tab** එය ඉහළට ගෙන යයි.',
        'කිසිදා numbers හෝ bullet සංකේත අතින් type කරන්න එපා: අයිතම චලනය වන විට ඒවා නැවත අංකනය නොවේ.',
      ],
    },
    {
      title: 'Styles: Word හි වැදගත්ම කුසලතාව',
      body: [
        '**Home › Styles**: paragraph එකක් තුළ click කර, ඉන්පසු style එකක් click කරන්න. මාතෘකාවට Title, කොටස් සඳහා Heading 1, උප කොටස් සඳහා Heading 2, body text සඳහා Normal.',
        'Headings **View › Navigation Pane** හි පෙනේ: යාමට click කරන්න, මුළු කොටසක්ම ගෙන යාමට අදින්න (desktop; browser එකේ, cut සහ paste).',
        'Contents පිටුවක් headings වලින් ස්වයංක්‍රීයව ගොඩනැගෙන අතර, style එකක් එක් වරක් වෙනස් කිරීමෙන් සෑම heading එකක්ම update වේ (desktop: style එක right-click › Modify).',
      ],
      keys: ['Heading 1', 'Heading 2', 'Normal'],
    },
  ],
  tasks: {
    styles: {
      title: 'Title, Heading 1 සහ Heading 2 යොදන්න',
      steps: [
        'පළමු පේළිය තුළ click කර Home › Styles හි **Title** තෝරන්න.',
        'කොටස් නම් හයට **Heading 1** යොදන්න: Summary, Output by line, Highlights, Issues and actions, Plan for December, Sign-off.',
        'උප කොටස් දෙකට **Heading 2** යොදන්න: Downtime සහ Changeovers.',
      ],
      hints: ['මුලින්ම paragraph එකක් තුළ click කරන්න: style එකක් මුළු paragraph එකටම අදාළ වේ.', 'Shortcuts: Heading 1 සඳහා Ctrl + Alt + 1, Heading 2 සඳහා Ctrl + Alt + 2.'],
      success: 'සෑම heading එකක්ම දැන් සැබෑ ව්‍යුහයකි: Navigation pane එකට සහ contents පිටුවකට එය භාවිත කළ හැක.',
    },
    move: {
      title: 'Highlights, Output by line ට ඉහළට ගෙන යන්න',
      steps: ['**View › Navigation Pane** විවෘත කරන්න.', '**Highlights**, **Output by line** මතට අදින්න: මුළු කොටසම එයට ඉහළට යයි.'],
      hints: [
        'Headings pane එකේ පෙනෙන්නේ ඒවා Heading styles භාවිත කළ පසුවයි (task 1).',
        'Word for the web හි, heading එක සහ එහි paragraphs select කර, cut කර, Output by line ට ඉහළින් paste කරන්න.',
      ],
      success: 'Heading එක එහි සියලු text සමඟ චලනය විය: කොටස් තිබෙන්නේ එයටයි.',
    },
    spacing: {
      title: '6 pt after, සහ හිස් පේළි නැත',
      steps: [
        'හිස් paragraphs දැකීමට **Show/Hide ¶** on කරන්න.',
        'සෑම හිස් paragraph එකක්ම මකන්න (¶ මත click කර Backspace ඔබන්න).',
        'සියලු body text select කර ([[Ctrl + A]] ප්‍රමාණවත්) **Layout › Spacing After**, **6 pt** ලෙස සකසන්න (හෝ Home › Line Spacing › Add Space After Paragraph).',
      ],
      hints: ['හිස් paragraph එකක් තමන්ගේම පේළියක ¶ එකක් ලෙස පෙනේ.', 'Ctrl + A ඉන්පසු Spacing After 6 pt මගින් සෑම paragraph එකක්ම එකවර සකසයි.'],
      success: 'Space After මගින් සමාන පරතර: ඒවා කිසිදා පිටුවක ඉහළින් නොවැටේ.',
    },
    lists: {
      title: 'Bulleted සහ numbered lists',
      steps: ['Highlights paragraphs හතර select කර **Home › Bullets** click කරන්න.', 'Plan for December paragraphs තුන select කර **Home › Numbering** click කරන්න.'],
      hints: ['පේළි කිහිපයක් එකවර select කිරීමට වම් margin එක දිගේ පහළට අදින්න.', 'Numbering අනුපිළිවෙළට ඇති පියවර සඳහායි; bullets ඕනෑම අනුපිළිවෙළක ඇති අයිතම සඳහායි.'],
      success: 'සැබෑ lists, අයිතම චලනය වන විට තමන්වම නැවත අංකනය කරයි.',
    },
    bold: {
      title: 'ප්‍රධාන සංඛ්‍යා bold කරන්න',
      steps: ['Summary හි, **57,650**, **58,000** සහ **6.5 hours** bold කරන්න ([[Ctrl + B]]).'],
      hints: ['Number එකක් select කිරීමට එය double-click කරන්න; “6.5 hours” සඳහා වචන දෙකම මතින් අදින්න.'],
      success: 'පාඨකයා සොයන numbers, bold මගින් කැපී පෙනේ.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: styles',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Bold text එකකට කළ නොහැකි, heading එකකින් Word ට කළ හැකි දේ ගැන සිතන්න.'],
      success: 'දිගු document එකක් සමඟ වැඩ කිරීම පහසු කරන්නේ styles ය.',
      quiz: [
        {
          q: 'Heading එකක් අතින් bold සහ විශාල කරනවා වෙනුවට Heading 1 යොදන්නේ ඇයි?',
          options: ['එය එකම ලෙස පෙනේ, එබැවින් වෙනසක් නැත', 'Heading එක Navigation pane එකේ සහ contents හි පෙනෙන අතර, සියලු headings එකවර වෙනස් කළ හැක', 'Bold text print කළ නොහැක'],
          why: 'Styles ඔබට navigation, ස්වයංක්‍රීය contents පිටුවක් සහ පෙනුම වෙනස් කිරීමට එක් තැනක් ලබා දෙයි.',
        },
        {
          q: 'Paragraphs අතර පරතරය ඇති කළ යුත්තේ කුමක්ද?',
          options: ['හිස් paragraph එකක් (Enter දෙවරක් ඔබන්න)', 'Paragraph settings හි Space After, උදා: 6 pt', 'Spaces පේළියක්'],
          why: 'Space After කිසිදා පිටුවක ඉහළින් නොවැටෙන සමාන පරතර ලබා දෙයි.',
        },
        {
          q: 'Word for the web හි Navigation pane එකේ heading එකක් ඇදිය නොහැක. ඔබ කොටසක් ගෙන යන්නේ කෙසේද?',
          options: ['අලුත් තැනේ එය නැවත type කරන්න', 'Heading එක සහ එහි text select කර, cut (Ctrl + X) කර අලුත් තැනේ paste (Ctrl + V) කරන්න', 'Browser එකේ කොටස් ගෙන යා නොහැක'],
          why: 'Cut සහ paste මුළු කොටසම ගෙන යයි. Desktop හි (සහ මේ පුහුණුවේ) Navigation pane එකේ එය ඇදීමටද හැක.',
        },
      ],
    },
  },
  msgs: WORD_MSGS,
};

export default w3;
