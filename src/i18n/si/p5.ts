import type { ModuleSi } from '../course';
import { PPT_MSGS } from './ppt-msgs';

const p5: ModuleSi = {
  title: 'Review, share සහ print',
  tagline: 'Comments, sharing, accessibility, PDF සහ handouts',
  learn: [
    {
      title: 'Comments සහ @mentions',
      body: [
        'Text එකක් හෝ object එකක් select කර, ඉන්පසු **Review › New Comment** ([[Ctrl + Alt + M]]).',
        '**@** සහ නමක් type කරන්න: ඔවුන්ට comment එකට link එකක් සහිත email එකක් ලැබේ.',
        'Thread එකේ reply කර, වැඩය අවසන් වූ විට එය **Resolve** කරන්න.',
        'Comments Slide Show එකේ කිසිදා නොපෙන්වයි, නමුත් deck එක team එකෙන් පිටත යැවීමට පෙර ඒවා මකන්න.',
      ],
    },
    {
      title: 'Share කර එකට වැඩ කරන්න',
      body: [
        '**Share** › නම් එක් කරන්න හෝ link එකක් copy කරන්න. යැවීමට පෙර **Can edit** හෝ **Can view** තෝරන්න.',
        'කිහිප දෙනෙකුට එකවර වෙනස් slides edit කළ හැක.',
        '**File › Info › Version History** පැරණි versions පෙන්වයි හෝ ප්‍රතිස්ථාපනය කරයි.',
      ],
      tip: 'Attachments නොව links share කරන්න: සියලු දෙනා එකම file එකේ වැඩ කරයි.',
    },
    {
      title: 'Accessibility පරීක්ෂා කරන්න',
      body: [
        '**Review › Check Accessibility** ගැටලු සහ ඒවා නිවැරදි කරන ආකාරය ලැයිස්තු කරයි.',
        'සෑම slide එකකටම title placeholder එකේ මාතෘකාවක් දෙන්න, සහ එකිනෙකට වෙනස් කරන්න.',
        'පින්තූර සහ icons වලට alt text එක් කරන්න; හුදෙක් සැරසිලි ඒවා mark කරන්න.',
      ],
    },
    {
      title: 'PDF ලෙස save කර handouts print කරන්න',
      table: {
        head: ['Print option', 'ඔබට ලැබෙන දේ', 'භාවිත කරන්නේ'],
        rows: [
          ['Full Page Slides', 'පිටුවකට එක slide එකක්', 'Deck එක කියවීමට හෝ පරීක්ෂා කිරීමට'],
          ['Notes Pages', 'උඩින් slide එක, යටින් ඔබේ notes', 'ඉදිරිපත් කරන විට ඔබේම පිටපත'],
          ['Handouts', 'පිටුවකට slides කිහිපයක්', 'Audience එකට තබා ගැනීමට දෙයක්'],
        ],
      },
      tip: 'යැවීමට පෙර අවසන් පරීක්ෂාව: අක්ෂර වින්‍යාසය, slide මාතෘකා, alt text, comments නැත, PDF එක එක් වරක් විවෘත කර ඇත.',
    },
  ],
  tasks: {
    comment: {
      title: 'Downtime ගැන comment කර කෙනෙකු @mention කරන්න',
      steps: [
        '**Issues and actions** වෙත ගොස් පැය 6.5 පෙන්වන bullets click කරන්න.',
        '**Review › New Comment** click කරන්න.',
        '`@Kasun can you confirm the 6.5 hours of downtime?` type කර (ලැයිස්තුවෙන් Kasun Perera තෝරන්න) post කරන්න.',
      ],
      hints: ['@ type කිරීමෙන් පුද්ගලයන්ගේ ලැයිස්තුවක් විවෘත වේ.', 'Comment එක ඔබ සිටින slide එකට සම්බන්ධ වේ.'],
      success: 'Kasun ට ඔබේ comment එකට කෙලින්ම link වන email එකක් ලැබෙනු ඇත.',
    },
    reply: {
      title: 'ඔබේ partner ට reply කර thread එක resolve කරන්න',
      steps: ['**Comments** විවෘත කරන්න (ඉහළ දකුණේ).', 'ඔබේ partner ගේ comment එක click කර, reply එකක් type කර **Reply** click කරන්න.', '**Resolve thread** click කරන්න.'],
      hints: ['ඔබේ partner ගේ comment එක ඇත්තේ Issues and actions හි.', 'Resolve කළ threads ඔබ මකන තුරු file එකේ රැඳේ.'],
      success: 'සංවාදයට පිළිතුරු දී අවසන් කර ඇත.',
    },
    access: {
      title: 'සෑම accessibility error එකක්ම නිවැරදි කරන්න',
      steps: ['**Review › Check Accessibility** click කරන්න.', 'සෑම error එකක්ම වෙත යාමට එය click කර නිවැරදි කරන්න.'],
      hints: [
        'මාතෘකාවක් නැති slide එකක්: ලිහිල් text box එක මකා, slide එකට title placeholder එකක් ඇති layout එකක් දී (Home › Layout › Title Only), ඉන්පසු මාතෘකාව type කරන්න.',
        'Alt text නැති විට: icon එක right-click කරන්න › View Alt Text.',
      ],
      success: 'Errors නැත: ඕනෑම ආකාරයකින් කියෙව්වත් සියලු දෙනාට එකම පණිවිඩය ලැබේ.',
    },
    share: {
      title: 'Deck එක Can view ලෙස share කරන්න',
      steps: ['ඉහළ දකුණේ **Share** click කරන්න.', '`Partner` type කර, **Can view** තෝරා, **Send** click කරන්න.'],
      hints: ['පුහුණුව පමණයි: කිසිවක් යැවෙන්නේ නැත.', 'Can view මගින් මිනිසුන්ට deck එක කියවිය හැකි නමුත් වෙනස් කළ නොහැක.'],
      success: 'ඔබේ partner ට deck එක කියවිය හැකි නමුත් වෙනස් කළ නොහැක.',
    },
    pdf: {
      title: 'PDF එකක් save කරන්න',
      steps: ['**File › Export › Download as PDF** click කරන්න.'],
      hints: ['PDF එකක් සෑම තැනකම එක ලෙස පෙනෙන අතර අහම්බෙන් වෙනස් කළ නොහැක.'],
      success: 'කියවීමට පමණක් අවශ්‍ය අයට read-only පිටපතක්.',
    },
    handouts: {
      title: 'පිටුවකට slides 3 ක් සහිත handouts preview කරන්න',
      steps: ['**File › Print** click කරන්න.', 'Layout යටතේ **Handouts** සහ **3 slides per page** තෝරන්න.', 'Preview එක බලා, ඉන්පසු **Print** click කරන්න.'],
      hints: ['පිටුවකට 3 ක් මගින් audience එකේ notes සඳහා සෑම slide එකක් අසලම පේළි ඉතිරි කරයි.'],
      success: 'Handouts audience එකට තබා ගැනීමට සහ ලිවීමට දෙයක් ලබා දෙයි.',
    },
  },
  msgs: PPT_MSGS,
};

export default p5;
