import type { ModuleSi } from '../course';
import { PPTI_MSGS } from './ppti-msgs';

const pi5: ModuleSi = {
  title: 'එකට වැඩ කිරීම සහ අවසන් සැකසුම්',
  tagline: 'කර්තෘවරුන් බොහොමයක්, සැමට කියවිය හැකි එක් deck එකක් සහ අවසාන පරීක්ෂා',
  learn: [
    {
      title: 'බොහෝ දෙනෙක්, එක් deck එකක්',
      body: [
        '**සෑම හිමිකරුවෙකුටම එක් section එකක්**, section නමේ ඔවුන්ගේ නම සමඟ.',
        '**Comments සහ @mentions**: අසන්න, reply කරන්න, resolve කරන්න. වෙන කෙනෙකුගේ slide එකක් ඔවුන්ට නොකියා වෙනස් නොකරන්න.',
        '**Home › Reuse Slides** වෙනත් deck එකක slides ඔබේ design එකෙන් ගෙන එයි.',
        '**File › Info › Version History** පැරණි version එකක් ආපසු ගෙන එයි.',
        'අවසාන පරීක්ෂාව එක් අයෙක් කරයි, එවිට deck එක එකම deck එකක් ලෙස පෙනේ.',
      ],
    },
    {
      title: 'Accessibility ගැඹුරින්',
      table: {
        head: ['පරීක්ෂාව', 'ඇයි'],
        rows: [
          ['පින්තූර සහ charts වල alt text', 'Screen reader එකක් එය හඬ නඟා කියවයි'],
          ['Decorative ලෙස ලකුණු කළ පින්තූර', 'Screen reader එක ඒවා මඟ හරියි'],
          ['Reading order', 'Text නිවැරදි අනුපිළිවෙළින් කියවේ'],
          ['සෑම slide එකකටම වෙනස් මාතෘකාවක්', 'මාතෘකාවෙන් slide එකක් සොයා ගත හැක'],
          ['යන්නේ කොහේදැයි කියන links', '“Click here” කිසිවක් නොකියයි'],
          ['Videos වල captions', 'හඬ නොඇසෙන අය සඳහා'],
          ['වර්ණයෙන් පමණක් නොවේ', 'Label එකක් හෝ ලකුණක් එක් කරන්න'],
        ],
      },
    },
    {
      title: 'බෙදා ගැනීමට පෙර අවසාන පරීක්ෂා',
      body: [
        '1. **Spelling** සහ **Replace Fonts**.',
        '2. Slides **Reset** කරන්න.',
        '3. **Inspect Document**: comments, notes සහ පුද්ගලික තොරතුරු.',
        '4. **Compress Pictures** සහ videos trim කිරීම.',
        '5. **Sensitivity label** එක.',
        '6. **මුළු show එකම**, එක් වරක්: සෑම link, Zoom, animation සහ video එකක්ම.',
      ],
      tip: 'පිටපතක් inspect කරන්න. ඔබේ notes සහ comments තවමත් අවශ්‍ය විය හැක.',
    },
  ],
  tasks: {
    owner: {
      title: 'Section එකක් එහි හිමිකරුට දෙන්න',
      steps: ['**Untitled Section** right-click කරන්න › **Rename Section**.', 'එය `Quality – Rania Haddad` ලෙස නම් කරන්න.'],
      hints: ['Section headings ඇත්තේ වම් පැත්තේ slide ලැයිස්තුවේ.'],
      success: 'ඇසිය යුත්තේ කාගෙන්දැයි සැවොම දනී.',
    },
    comment: {
      title: 'Comment එකකට පිළිතුරු දෙන්න',
      steps: ['**Review › Show Comments** විවෘත කරන්න. Kasun L02 සංඛ්‍යාව ගැන අසයි.', 'Reply කර Kasun mention කරන්න: `@Kasun Perera Yes, 6.5 hours is right.`', 'Thread එක **Resolve** කරන්න.'],
      hints: ['මුලින්ම comment එක click කරන්න: Reply box එක එයට පහළින් පෙනේ. @ type කර නමක් තෝරන්න.'],
      success: 'Kasun ට පණිවිඩයක් ලැබේ, ප්‍රශ්නය අවසන්.',
    },
    reuse: {
      title: 'Quality කණ්ඩායමේ slide එකක් ගෙන එන්න',
      steps: ['**How quality looks** slide එක click කර, ඉන්පසු **Home › Reuse Slides**.', '**Quality Review – Nov 2026.pptx** විවෘත කර **Defect rate fell to 1.8%** click කරන්න.', 'Slide එක ඔබේ design එක ගන්නා සේ **Keep source formatting** untick කර තබන්න.'],
      hints: ['Slide එක ඔබ සිටින එකට පසුව එක් වේ.', 'එය අඳුරු නම්, Ctrl + Z ඔබා box එක untick කරන්න.'],
      success: 'ඔවුන්ගේ අන්තර්ගතය, ඔබේ design එක.',
    },
    reading: {
      title: 'Reading order එක නිවැරදි කරන්න',
      steps: ['**Three steps to a faster changeover** හි: **Review › Reading Order Pane**.', 'මුලින්ම මාතෘකාව, ඉන්පසු පියවර 1, 2 සහ 3 තබන්න.'],
      hints: ['ඊතල ලැයිස්තුවේ object එකක් ඉහළට හෝ පහළට ගෙන යයි.', 'Slide එක එලෙසම පෙනේ. වෙනස් වන්නේ screen readers සඳහා අනුපිළිවෙළ පමණයි.'],
      success: 'දැන් screen reader එකක් නිවැරදි අනුපිළිවෙළින් කතාව කියයි.',
    },
    alt: {
      title: 'Accessibility පරීක්ෂාව සමත් වන්න',
      steps: ['**Review › Check Accessibility**, ලැයිස්තුව එකින් එක නිවැරදි කරන්න.', 'කණ්ඩායමේ ඡායාරූපයට alt text ලියන්න. කොනේ ඇති කුඩා **factory** පින්තූරය **decorative** ලෙස ලකුණු කරන්න.', 'Slides දෙකක මාතෘකාව **What we do next** වේ. එකක් වෙනස් කරන්න.'],
      hints: ['පින්තූරයක් right-click කරන්න › View Alt Text.', 'හොඳ alt text එකක් පින්තූරයේ වැදගත් දේ එක් වාක්‍යයකින් කියයි.'],
      success: 'සැමට deck එක භාවිත කළ හැක, මාතෘකාවෙන් සෑම slide එකක්ම සොයා ගත හැක.',
    },
    link: {
      title: 'යන්නේ කොහේදැයි කියන link එකක් ලියන්න',
      steps: ['**How quality looks** හි “Click here” ලෙස link එකක් ඇත.', 'Box එක select කර [[Ctrl + K]] ඔබා **Text to display** එක `November defect list (Excel)` ලෙස වෙනස් කරන්න.'],
      hints: ['මුළු box එකම select වන සේ එහි දාරය click කරන්න.'],
      success: 'Link එක පමණක් ඇසුණත් එහි තේරුම පැහැදිලියි.',
    },
    polish: {
      title: 'Fonts, layout සහ file ප්‍රමාණය',
      steps: ['**Replace Fonts**: Arial වෙනුවට **Calibri**.', '**Issues and actions** slide එක Reset කරන්න.', 'පින්තූරයක් select කර, ඉන්පසු සියලු පින්තූර සඳහා **Compress Pictures**: **Web** හෝ **E-mail**.'],
      hints: ['File එක තවමත් විශාල නම්, සියලු පින්තූර E-mail සඳහා compress කරන්න.', 'Apply only to this picture untick කරන්න.'],
      success: 'එකම පෙනුමක්, e-mail එකකට ගැළපෙන file එකක්.',
    },
    inspect: {
      title: 'Document එක inspect කරන්න',
      steps: ['Deck එක පාරිභෝගිකයෙකුට යයි. **File › Info: Inspect Document**, ඉන්පසු **Inspect**.', 'ගැටලුවක් ඇති සෑම පේළියකම **Remove All** click කරන්න.'],
      hints: ['මුලින්ම comment task එක කරන්න: මෙම පියවර comments මකයි.', 'Notes වල පාරිභෝගිකයෙකු නොකියවිය යුතු දේ තිබිය හැක.'],
      success: 'Comments නැත, notes නැත, නම් නැත, සැඟවුණු objects නැත.',
    },
    final: {
      title: 'Label එක එක් කර මුළු show එකම ධාවනය කරන්න',
      steps: ['**Review › Sensitivity › Confidential**, මෙය එක් පාරිභෝගිකයෙකුට පමණක් නිසා.', '[[F5]] ඔබා සෑම slide එකක්ම අවසානය දක්වා බලන්න.'],
      hints: ['“End of slide show” පෙනෙන තුරු Right arrow ඔබන්න.'],
      success: 'ප්‍රේක්ෂකයින් දකින සියල්ල ඔබ දැක ඇත.',
    },
    quiz: {
      title: 'පරීක්ෂාව: එකට වැඩ කිරීම',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['පළමු පාඩම් දෙක නැවත කියවන්න.'],
      success: 'පැහැදිලි නීති පැහැදිලි deck එකක් සාදයි.',
      quiz: [
        { q: 'සගයෙකුගේ slide එකක වැරදීමක් ඔබ දකී. ඔබ කරන්නේ කුමක්ද?', options: ['නිවැරදි කර කිසිවක් නොකියනවා', 'Comment එකක් එක් කර ඔවුන්ව @mention කරනවා', 'Deck එකේ ඔබේම පිටපතක් සාදනවා'], why: 'ඔවුන් ඒ ගැන දැන ගනී, තීරණය කළ දේ thread එක පෙන්වයි.' },
        { q: 'රතු සහ කොළ bars නරක සහ හොඳ පෙන්වයි. අඩුව ඇත්තේ කුමක්ද?', options: ['දීප්තිමත් වර්ණ', 'වර්ණයට අමතරව label එකක් හෝ ලකුණක්', 'Animation එකක්'], why: 'සමහර අයට රතු සහ කොළ අතර වෙනස නොපෙනේ.' },
      ],
    },
  },
  msgs: PPTI_MSGS,
};

export default pi5;
