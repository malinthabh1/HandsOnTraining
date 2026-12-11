import type { ModuleSi } from '../course';
import { PPT_MSGS } from './ppt-msgs';

const p2: ModuleSi = {
  title: 'Slides සහ text',
  tagline: 'Layouts සහ placeholders, slides සංවිධානය කිරීම, සහ මිනිසුන්ට කියවිය හැකි text',
  learn: [
    {
      title: 'Layouts සහ placeholders',
      body: [
        '**Home › New Slide** කර layout එකක් තෝරන්න. **Home › Layout** මගින් දැනට ඇති slide එකක layout එක වෙනස් කරයි.',
        '**Placeholders** වල, එනම් තිත් කොටු වල type කරන්න. ඒවා සෑම slide එකකම ප්‍රමාණය සහ ස්ථානය එක ලෙස තබයි.',
        'මාතෘකා සඳහා **ලිහිල් text boxes වළක්වන්න**: Designer, outline එක සහ screen readers තේරුම් ගන්නේ placeholders පමණයි.',
      ],
      tip: 'නීතිය: slide මාතෘකාව සෑම විටම title placeholder එකේ type කරන්න.',
    },
    {
      title: 'Slides සංවිධානය කිරීම',
      table: {
        head: ['කිරීමට', 'මෙය කරන්න'],
        rows: [
          ['Slide එකක් එක් කිරීමට', 'Home › New Slide, නැත්නම් Ctrl + M'],
          ['Duplicate කිරීමට', 'Thumbnail එක right-click කරන්න › Duplicate Slide'],
          ['අනුපිළිවෙළ වෙනස් කිරීමට', 'Thumbnails drag කරන්න, නැත්නම් Slide Sorter භාවිත කරන්න'],
          ['සැඟවීමට', 'Right-click › Hide Slide: එය file එකේ රැඳෙන නමුත් show එකේදී මඟ හැරේ'],
          ['මැකීමට', 'Thumbnail එක select කර Delete ඔබන්න. Ctrl + Z එය ආපසු ගෙන එයි'],
        ],
      },
    },
    {
      title: 'මිනිසුන්ට කියවිය හැකි slide text ලිවීම',
      body: ['**එක් slide එකකට එක අදහසක්.** මාතෘකාවෙන් කරුණ කියයි.', '**කෙටි bullets:** එකකට වචන කිහිපයක්, උපරිම 6 ක් පමණ.', '**විස්තර notes වලට:** ඒවා කියන්න, පෙන්වන්න එපා.'],
      keys: ['Bullet එකක් එක level එකක් ඇතුළට', 'Bullet එකක් එක level එකක් පිටතට'],
    },
    {
      title: 'Text format කිරීම',
      keys: ['Bold, italic, underline', 'Text විශාල / කුඩා කරන්න', 'වමට / මැදට / දකුණට align කරන්න', 'Text formatting ඉවත් කරන්න'],
      body: ['Theme fonts සහ වර්ණ භාවිත කරන්න: ඒවා theme එක සමඟ එකට වෙනස් වේ.', 'අනෙක් ඒවාට වඩා වෙනස් ලෙස පෙනෙන text සාමාන්‍යයෙන් copy සහ paste වලින් පැමිණේ. **Format Painter** නිවැරදි පෙනුම එයට copy කරයි.'],
    },
  ],
  tasks: {
    size: {
      title: 'Slides widescreen කරන්න',
      steps: ['**Design › Slide Size** විවෘත කරන්න.', '**Widescreen (16:9)** තෝරන්න.'],
      hints: ['පැරණි decks 4:3 ය. Screens සහ Teams 16:9 ය.'],
      success: 'Widescreen කළු තීරු නොමැතිව නවීන screen එකක් පුරවයි.',
    },
    layout: {
      title: 'Output by line ට සැබෑ මාතෘකාවක් දෙන්න',
      steps: [
        '**Output by line** slide එක select කරන්න. එහි මාතෘකාව Blank slide එකක ඇති ලිහිල් text box එකකි.',
        'පැරණි text box එකේ දාරය click කර [[Delete]] ඔබන්න.',
        '**Home › Layout** විවෘත කර **Title Only** තෝරන්න.',
        'අලුත් title placeholder එකේ click කර `Output by line` type කරන්න.',
      ],
      hints: ['මුළු box එකම select කිරීමට පැරණි text box එකේ දාරය (text එක නොව) click කර, ඉන්පසු Delete ඔබන්න.', 'ඔබ type කරන තුරු title placeholder එකේ “Click to add title” ලෙස දැක්වේ.'],
      success: 'දැන් slide එකට සැබෑ මාතෘකාවක් ඇත: screen readers, Designer සහ outline එකට එය සොයාගත හැක.',
    },
    summary: {
      title: 'Summary paragraph එක කෙටි bullets බවට හරවන්න',
      steps: [
        '**Summary** හි, paragraph එක **කෙටි bullets තුනක් හෝ හතරක්** (එකකට වචන 6 ක් පමණ) ලෙස නැවත ලියන්න. උදාහරණයක් ලෙස: `99.4% of target`, `57,650 vs 58,000 pieces`, `3 of 5 lines on target`, `L02 short: breakdown`.',
        '**Notes pane** එක විවෘත කර විස්තර එහි දමන්න: සංඛ්‍යා සහ L02 අඩු වූයේ ඇයි කියා.',
      ],
      hints: ['සෑම කරුණක්ම තමන්ගේම bullet එකක් වන සේ කරුණු අතර Enter ඔබන්න.', 'දිගු වාක්‍යය cut කර (Ctrl + X), notes වලට paste කර (Ctrl + V), ඉන්පසු කෙටි bullets type කරන්න.'],
      success: 'Slide එක බැලීමට ඇති දෙයක් වන අතර notes වල ඔබ කියන දේ තිබේ.',
    },
    indent: {
      title: 'Action පේළි එක level එකක් ඇතුළට ගෙන යන්න',
      steps: ['**Issues and actions** හි, **Action** වලින් ආරම්භ වන සෑම පේළියකම click කරන්න.', 'එය එක level එකක් ඇතුළට ගෙන යාමට [[Tab]] ඔබන්න.'],
      hints: ['පේළියේ ආරම්භයේ click කර, ඉන්පසු Tab ඔබන්න.', 'Shift + Tab පේළියක් නැවත පිටතට ගෙන යයි.'],
      success: 'දැන් සෑම action එකක්ම එය විසඳන issue එකට යටින් පිහිටයි.',
    },
    painter: {
      title: 'අමුතු ලෙස පෙනෙන highlight එක Format Painter මගින් නිවැරදි කරන්න',
      steps: ['**Highlights** හි, එක් bullet එකක් වෙනස් ලෙස පෙනේ: එය email එකකින් paste කර ඇත.', 'සාමාන්‍ය bullet එකක click කර, ඉන්පසු **Home › Format Painter** click කරන්න.', 'නිවැරදි පෙනුම යෙදීමට අමුතු bullet එක මතින් drag කරන්න.'],
      hints: ['Format Painter copy කරන්නේ පෙනුමයි, text නොවේ.', 'නැත්නම් අමුතු text එක select කර එහි formatting ඉවත් කිරීමට Ctrl + Space ඔබන්න.'],
      success: 'සියලු bullets නැවත ගැළපේ.',
    },
    spelling: {
      title: 'අක්ෂර වින්‍යාස වැරදි තුන නිවැරදි කරන්න',
      steps: ['**Review › Spelling** විවෘත කරන්න, නැත්නම් රතු රැලි ඉරක් ඇති ඕනෑම වචනයක් right-click කරන්න.', 'වැරදි තුනම නිවැරදි කරන්න.'],
      hints: ['ඔබ තවම නැවත ලියා නැත්නම් ඒවා සියල්ල Summary slide එකේ ඇත.', 'Spelling pane එක එකින් එක ඔබව ගෙන යයි.'],
      success: 'අක්ෂර වින්‍යාස වැරදි නැත.',
    },
    order: {
      title: 'Issues and actions සැලැස්මට පෙර ගෙන යන්න',
      steps: ['Thumbnails වල **Issues and actions** එක **Plan for December** ට ඉහළට drag කරන්න.'],
      hints: ['නැත්නම් Slide Sorter (View tab) වෙත මාරු වී tile එක drag කරන්න.', 'Thumbnail එක select කර Ctrl + Up ඔබන්නද පුළුවන්.'],
      success: 'දැන් කතාව යන්නේ: සිදු වූ දේ, ඒ ගැන අප කරන දේ, ඉන්පසු සැලැස්ම.',
    },
    questions: {
      title: 'අවසානයට Questions? slide එකක් එක් කරන්න',
      steps: ['අවසන් thumbnail එක click කරන්න.', '[[Ctrl + M]] ඔබා (නැත්නම් **Home › New Slide**) **Title Only** තෝරන්න.', 'මාතෘකාවේ `Questions?` type කරන්න.'],
      hints: ['අලුත් slide එකක් එකතු වන්නේ ඔබ select කළ slide එකට පසුවයි.', 'Home › New Slide ▾ සියලු layouts පෙන්වයි.'],
      success: 'පැහැදිලි අවසානයක්, සහ මිනිසුන් ප්‍රශ්න අසන අතරතුර තබා ගත හැකි slide එකක්.',
    },
  },
  msgs: PPT_MSGS,
};

export default p2;
