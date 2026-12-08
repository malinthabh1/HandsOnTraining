import type { ModuleSi } from '../course';
import { WORD_MSGS } from './word-msgs';

const w2: ModuleSi = {
  title: 'Type කිරීම සහ edit කිරීම',
  tagline: 'එක් වරක් නිවැරදිව type කරන්න, ඉක්මනින් නිවැරදි කරන්න: ¶ සලකුණු, page breaks, paste options, Replace සහ Editor',
  learn: [
    {
      title: 'නිවැරදිව type කිරීම',
      body: [
        '**Text එක wrap වීමට ඉඩ දෙන්න.** පේළියේ අවසානයේදීත් type කරගෙන යන්න. Enter ඔබන්නේ අලුත් paragraph එකක් ආරම්භ කිරීමට පමණයි.',
        '**Shift + Enter** එකම paragraph එකේ අලුත් පේළියක් ආරම්භ කරයි, උදාහරණයක් ලෙස ලිපිනයක.',
        '**Ctrl + Enter** අලුත් පිටුවක් ආරම්භ කරයි. ඊළඟ පිටුවට යාමට කිසිදා Enter බොහෝ වාර ගණනක් ඔබන්න එපා.',
        '**Show ¶** (Ctrl + Shift + 8) ඇත්තටම තිබෙන දේ පෙන්වයි: සෑම Enter එකක්ම ¶ ලෙස, spaces highlight කර.',
        'Spaces මගින් දේවල් පෙළගස්වන්න එපා: Tab, alignment හෝ table එකක් භාවිත කරන්න. Spaces කඩදාසිය මත කිසිදා පෙළට නොසිටී.',
      ],
    },
    {
      title: 'Copy, paste සහ Format Painter',
      table: {
        head: ['Paste option', 'සිදු වන දේ', 'භාවිත කරන්නේ'],
        rows: [
          ['Keep Source Formatting', 'Paste කළ text එක එහි පෙනුම තබා ගනී', 'ඔබේම documents අතර copy කරන විට'],
          ['Merge Formatting', 'Paste කරන තැනේ පෙනුම ගනී', 'Style කළ කොටසකට text එක් කරන විට'],
          ['Keep Text Only', 'සාමාන්‍ය text, කිසිදු formatting නැත', 'Email, web pages හෝ PDF වලින් paste කරන විට'],
        ],
      },
      body: ['Paste කළ පසු Paste Options button එක පෙනේ. **Ctrl + Shift + V** වහාම text පමණක් paste කරයි.'],
      tip: 'දැනටමත් අමුතු පෙනුමකින් paste වූ text ද? එය select කර Ctrl + Space ඔබන්න, නැත්නම් Home › Clear All Formatting.',
    },
    {
      title: 'Find සහ Replace',
      keys: ['Find: සෑම ගැළපීමක්ම Navigation pane එකේ ලැයිස්තු වේ', 'Replace'],
      body: [
        'මුල් ගැළපීම් කිහිපය එකින් එක පරීක්ෂා කර, ඉන්පසු **Replace All**. **More >>** යටතේ, **Find whole words only** සහ **Match case** අනවශ්‍ය වෙනස්කම් වළක්වයි.',
      ],
      tip: 'Find whole words only නොමැතිව “Line 1” replace කිරීමෙන් “Line 10”ද “L010” බවට වෙනස් වේ.',
    },
    {
      title: 'Editor සහ proofing',
      body: [
        'රතු රැලි ඉරක් යනු අක්ෂර වින්‍යාස වැරැද්දකි: යෝජනා සඳහා එය right-click කරන්න.',
        '**Review › Editor** (F7) මුළු document එකම පරීක්ෂා කර සෑම යෝජනාවක්ම ලැයිස්තු කරයි.',
        '**Review › Read Aloud** ඔබේ text එක කියවා දෙයි: අතපසු වූ වචන අල්ලා ගැනීමට පහසුම ක්‍රමය. Dictate (Home › Dictate) ඔබ කියන දේ type කරයි.',
      ],
    },
  ],
  tasks: {
    join: {
      title: '¶ පෙන්වා සලකුණු කළ paragraph එක නිවැරදි කරන්න',
      steps: [
        '**Home › Show/Hide ¶** on කරන්න ([[Ctrl + Shift + 8]]).',
        'Summary යටතේ ඇති කහ paragraph එක type කර ඇත්තේ සෑම පේළියක් අවසානයේම Enter ඔබමිනි. එය එක paragraph එකක් වන සේ ඒ Enters මකන්න (පේළියක ආරම්භයේ click කර, Backspace).',
        'Double spaces ද ඉවත් කරන්න: ¶ on විට සෑම space එකක්ම highlight වේ.',
      ],
      hints: ['“the target” ට මදක් පෙර click කර, Backspace ඔබා, වචන එකට ඇලුණොත් space එකක් type කරන්න.', '“pieces,” සහ “58,000.” ට පසුව එක පෙළට ඇති spaces දෙකක් සොයන්න.'],
      success: 'තනිවම wrap වන එක paragraph එකක්: ඉහළින් ඔබ කුමක් වෙනස් කළත් එය පිළිවෙළට පවතී.',
    },
    break: {
      title: 'හිස් පේළි page break එකකින් ප්‍රතිස්ථාපනය කරන්න',
      steps: [
        'අවසානයට scroll කරන්න. **Appendix: figures list** අලුත් පිටුවකට තල්ලු කිරීමට යමෙක් Enter බොහෝ වාරයක් ඔබා ඇත.',
        'හිස් paragraphs මකන්න (සෑම එකක්ම ¶ ලෙස පෙනේ): එකක් මත click කර, කිසිවක් ඉතිරි නොවන තුරු Backspace ඔබන්න.',
        '**Appendix: figures list** හි ආරම්භයේ click කර [[Ctrl + Enter]] ඔබන්න.',
      ],
      hints: ['හිස් ¶ පේළියක Backspace එය ඉවත් කරයි. Heading එක තුළටම මකන්න එපා.', 'Page break එකක් Page Break ලෙස නම් කළ තිත් ඉරක් ලෙස පෙනේ.'],
      success: 'ඉහළින් text කොතරම් වෙනස් වුවත්, appendix එක දැන් සැමවිටම තමන්ගේම පිටුවක ආරම්භ වේ.',
    },
    clear: {
      title: 'Paste කළ formatting ඉවත් කරන්න',
      steps: [
        '**Downtime** යටතේ, email එකකින් ආ සටහනක් Keep Source Formatting සමඟ paste කර ඇත: වෙනස් font, size සහ colour.',
        'මුළු සටහනම select කරන්න (එය triple-click කරන්න).',
        '[[Ctrl + Space]] ඔබන්න, නැත්නම් **Home › Clear All Formatting**.',
      ],
      hints: ['Triple-click මගින් මුළු paragraph එකම select වේ.', 'ඊළඟ වතාවේ, Keep Text Only (Ctrl + Shift + V) සමඟ paste කරන්න.'],
      success: 'සටහන දැන් වාර්තාවේ ඉතිරි කොටසට ගැළපේ. Keep Text Only මගින් එය වළක්වා ගත හැකිව තිබුණි.',
    },
    replace: {
      title: '“Line 1”, “L01” මගින් ප්‍රතිස්ථාපනය කරන්න',
      steps: [
        '[[Ctrl + H]] ඔබන්න (Home › Replace).',
        'Find what: `Line 1`  Replace with: `L01`.',
        '“Line 10” වෙනස් නොවන සේ **More >>** click කර **Find whole words only** tick කරන්න.',
        '**Replace All** click කරන්න.',
      ],
      hints: ['වාර්තාවේ “Line 1” තුනක් ඇති අතර, වෙනස් නොවිය යුතු “Line 10” එකක් ඇත.', 'Whole words නොමැතිව replace කළා නම්, Ctrl + Z එය undo කරයි.'],
      success: 'ප්‍රතිස්ථාපන තුනක්, “Line 10” නොවෙනස්ව. Numbers සමඟ whole words only වැදගත්.',
    },
    spell: {
      title: 'අක්ෂර වින්‍යාස වැරදි පහ නිවැරදි කරන්න',
      steps: ['**Review › Editor** විවෘත කරන්න (හෝ F7 ඔබන්න).', 'සෑම යෝජනාවකටම නිවැරදි වචනය click කරන්න, නැත්නම් රතු රැලි ඉරක් right-click කර යෝජනාව තෝරන්න.'],
      hints: ['වැරදි පහක් ඇත: Highlights, Summary, Downtime, Changeovers සහ Plan හි.', 'වචනයක් නැවත type කිරීමද කළ හැක.'],
      success: 'තවත් රැලි ඉරි නැත. නමුත් නිවැරදිව අකුරු ලියූ වැරදි වචනයක් Editor ට අල්ලා ගත නොහැක: එයද කියවන්න.',
    },
    listen: {
      title: 'Read Aloud මගින් සවන් දෙන්න',
      steps: ['Summary තුළ click කර, ඉන්පසු **Review › Read Aloud**. ■ button එකෙන් එය නවත්වන්න.', 'ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Read Aloud, select කළ text එක හෝ මුළු document එකම කියවයි.', 'ශබ්දයක් නැද්ද? එයද ගණන් ගැනේ: browser එකේ voice එකක් install කර නොතිබිය හැක.'],
      success: 'යැවීමට පෙර හොඳම අවසාන පරීක්ෂාව Read Aloud ය.',
      quiz: [
        {
          q: 'වාර්තාවේ ඊළඟ කොටස අලුත් පිටුවකින් ආරම්භ විය යුතුයි. ඔබ ඔබන්නේ කුමක්ද?',
          options: ['Cursor එක ඊළඟ පිටුවට එන තුරු Enter', '[[Ctrl + Enter]]', '[[Shift + Enter]]'],
          why: 'Ctrl + Enter, page break එකක් දමයි. ඉහළ text එක කවුරුන් හෝ edit කළ මොහොතේම අමතර Enters චලනය වේ.',
        },
        {
          q: 'ඔබ web page එකකින් paragraph එකක් paste කරන අතර එය අමුතු font සහ colour එකක් ගෙන එයි. එය වළක්වන paste option එක කුමක්ද?',
          options: ['Keep Source Formatting', 'Keep Text Only', 'ආරක්ෂිත එකම එක Merge Formatting ය'],
          why: 'Keep Text Only සාමාන්‍ය text paste කරයි, එය පසුව paste කරන තැනේ පෙනුම ගනී.',
        },
        {
          q: 'ඔබ Find whole words only tick නොකර “Line 1”, “L01” මගින් ප්‍රතිස්ථාපනය කරයි. “Line 10” ට කුමක් වේද?',
          options: ['කිසිවක් නැත', 'එය “L010” බවට පත් වේ', 'Word මුලින් අසයි'],
          why: 'Whole words නොමැතිව, “Line 10” තුළ ඇති “Line 1”ද ගැළපේ. Find whole words only tick කර, Replace All ට පෙර කිහිපයක් පරීක්ෂා කරන්න.',
        },
      ],
    },
  },
  msgs: WORD_MSGS,
};

export default w2;
