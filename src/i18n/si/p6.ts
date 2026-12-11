import type { ModuleSi } from '../course';
import { PPT_MSGS } from './ppt-msgs';

const p6: ModuleSi = {
  title: 'අවසන් project එක',
  tagline: 'අසම්පූර්ණ deck එක අවසන් මාසික සමාලෝචනයක් බවට පත් කර, ඉන්පසු ඉදිරිපත් කර share කරන්න',
  learn: [
    {
      title: 'Brief එක',
      body: [
        'මෙය නැවතත් module 2 හි අසම්පූර්ණ deck එකයි. පාඨමාලාවේ සියල්ල භාවිත කර එය අවසන් මාසික සමාලෝචනයක් බවට පත් කරන්න.',
        'දකුණු පැත්තේ tasks ඔබ ඉදිරියට යන විට, ඕනෑම අනුපිළිවෙළකින්, තනිවම tick වේ.',
      ],
      tip: 'හිර වුණාද? සෑම task එකක්ම එය ඉගැන්වූ module එක නම් කරයි.',
    },
    {
      title: 'ප්‍රධාන පුරුදු',
      body: [
        'Layouts සහ placeholders, සෑම slide එකකම මාතෘකාවක්.',
        'එක් slide එකකට එක අදහසක්: විස්තර notes වල.',
        'පෙනුම සඳහා theme එකක්; slide එකේ ඇති දේ align කරන්න.',
        'Rehearse කර, ඉන්පසු link එකක් හෝ PDF එකක් share කරන්න.',
      ],
    },
  ],
  tasks: {
    structure: {
      title: 'Widescreen, නිවැරදි layouts, සෑම slide එකකම මාතෘකාවක් (module 2)',
      steps: ['Slides **Widescreen (16:9)** කරන්න.', '**Output by line** ට **Title Only** layout එක සහ සැබෑ මාතෘකාවක් දෙන්න.', 'සෑම slide එකකටම මාතෘකාවක් ඇති බව සහතික කරන්න.'],
      hints: ['Design › Slide Size; Home › Layout.', 'Review › Check Accessibility මාතෘකා නැති slides සොයා ගනී.'],
      success: 'ව්‍යුහය නිවැරදියි.',
    },
    text: {
      title: 'Slides වල කෙටි bullets, විස්තර notes වල (modules 2 සහ 4)',
      steps: ['Summary paragraph එක කෙටි bullets බවට හරවන්න.', 'විස්තර Summary notes වලට දමන්න.', 'අක්ෂර වින්‍යාසය නිවැරදි කරන්න.'],
      hints: ['Bullet එකකට වචන 6 ක් පමණ.', 'Review › Spelling.'],
      success: 'කියවීමට පහසුයි, සහ විස්තර ඔබේ notes වල සූදානම්.',
    },
    visuals: {
      title: 'Theme එකක්, output table එක, alt text සහිත icons, SmartArt සැලැස්මක් (module 3)',
      steps: ['Theme එකක් සහ variant එකක් යොදන්න.', 'සංඛ්‍යා 4 × 6 table එකකට දමන්න.', 'Highlights වලට align කළ, වර්ණය වෙනස් කළ icons alt text සමඟ එක් කරන්න.', 'සැලැස්ම SmartArt process එකක් බවට හරවන්න.'],
      hints: ['Figures පේළි පළමු table cell එකට paste කරන්න.', 'Arrange › Align › Align Left icons පෙළට තබයි.'],
      success: 'ස්ථාවර පෙනුමක්, සහ පණිවිඩය රැගෙන යන visuals.',
    },
    motion: {
      title: 'සියලු slides වලට එක transition එකක්, highlights එකින් එක (module 4)',
      steps: ['Transition එකක් තෝරා **Apply To All** click කරන්න.', 'Highlights bullets **By Paragraph** animate කරන්න.'],
      hints: ['Transitions tab; Animations › Effect Options.'],
      success: 'අරමුණක් සහිත චලනය.',
    },
    present: {
      title: 'Speaker Coach සමඟ rehearse කර එක් වරක් ඉදිරිපත් කරන්න (module 4)',
      steps: ['**Slide Show › Rehearse with Coach**, අවම වශයෙන් slides තුනක්.', 'ඉන්පසු එය **From Beginning** සිට අවසානය දක්වා ඉදිරිපත් කරන්න (අවසන් slide එකට පසු Esc).'],
      hints: ['Right arrow ඉදිරියට ගෙන යයි; Esc අවසන් කරයි.'],
      success: 'Rehearse කර ඉදිරිපත් කළා.',
    },
    final: {
      title: 'අවසන් පරීක්ෂාව, link එක share කරන්න, PDF එකක් save කරන්න (module 5)',
      steps: ['**Check Accessibility** run කර සෑම error එකක්ම නිවැරදි කරන්න.', 'Deck එකේ ඉතිරි comments මකන්න.', 'එය **Can view** ලෙස share කර **PDF** එකක් save කරන්න.'],
      hints: ['Comments pane › Delete thread.', 'File › Export › Download as PDF.'],
      success: 'අවසන්, පරීක්ෂා කර, share කළා. ඉතා හොඳයි!',
    },
  },
  msgs: PPT_MSGS,
};

export default p6;
