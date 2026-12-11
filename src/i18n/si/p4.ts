import type { ModuleSi } from '../course';
import { PPT_MSGS } from './ppt-msgs';

const p4: ModuleSi = {
  title: 'Animation සහ ඉදිරිපත් කිරීම',
  tagline: 'Transitions, animations, speaker notes, Slide Show සහ Speaker Coach',
  learn: [
    {
      title: 'Transitions',
      body: [
        'Transition එකක් යනු slides අතර ඇති effect එකයි. **Transitions** tab එකේ Fade හෝ Push වැනි සියුම් එකක් තෝරන්න.',
        '**Apply To All** click කරන්න: මුළු deck එකටම එක transition එකක් අහඹු ලෙස නොව සැලසුම් කළ ලෙස පෙනේ.',
        '**Morph**: slide එකක් duplicate කර, copy එකේ දේවල් චලනය කර හෝ ප්‍රමාණය වෙනස් කර, ඉන්පසු එයට Morph යොදන්න. PowerPoint වෙනස animate කරයි.',
      ],
      tip: 'චලනය audience එකට අනුගමනය කිරීමට උදවු විය යුතුයි, කිසිදා අවධානය වෙනතකට නොයැවිය යුතුයි.',
    },
    {
      title: 'Animations',
      body: [
        'Placeholder එකක්, පින්තූරයක් හෝ shape එකක් select කර entrance එකක් තෝරන්න: **Appear** හෝ **Fade**.',
        '**Effect Options › By Paragraph** ඔබ කතා කරන අතරතුර bullets එකින් එක පෙන්වයි.',
        'අංක සහිත tags click අනුපිළිවෙළ පෙන්වයි. **Start**: On Click, With Previous හෝ After Previous.',
      ],
    },
    {
      title: 'Speaker notes',
      body: [
        'Script එකක් නොව prompts ලියන්න: slide එක කෙටියෙන් තබා ගත හැකි වන සේ ඔබ කියන විස්තර.',
        'Desktop **Presenter View** ඔබේ notes, ඊළඟ slide එක සහ timer එකක් පෙන්වයි; audience එකට පෙනෙන්නේ slide එක පමණයි.',
        'Browser එකේදී ඒවා කඩදාසියක තබා ගැනීමට **Notes Pages** print කරන්න.',
      ],
    },
    {
      title: 'Show එක අතරතුර keys',
      keys: ['ඊළඟ slide එක හෝ animation එක', 'එක පියවරක් ආපසු', 'Slide 5 වෙත පනින්න', 'කළු / සුදු තිරය; ආපසු පැමිණීමට නැවත ඔබන්න', 'Show එක අවසන් කරන්න'],
    },
    {
      title: 'Speaker Coach සමඟ rehearse කරන්න',
      body: [
        '**Slide Show › Rehearse with Coach.** Audience එක සිටිනවා සේ deck එක හරහා කතා කරන්න.',
        'Report එකේ වේගය, filler words, නැවත නැවත යෙදෙන වාක්‍ය ඛණ්ඩ සහ slide text කියවීම ආවරණය වේ. එක දෙයක් නිවැරදි කර නැවත උත්සාහ කරන්න.',
      ],
      tip: 'මෙම පුහුණුවේදී කිසිවක් record නොවේ: coach නියැදි report එකක් පෙන්වයි.',
    },
  ],
  tasks: {
    transition: {
      title: 'සෑම slide එකකටම එක transition එකක් යොදන්න',
      steps: ['**Transitions** tab එක විවෘත කර **Fade** හෝ **Push** තෝරන්න.', '**Apply To All** click කරන්න.'],
      hints: ['Preview එය වත්මන් slide එකේ play කරයි.', 'Apply To All මගින් transition එක සහ එහි duration එක සෑම slide එකකටම copy කරයි.'],
      success: 'සෑම slide එකක්ම එකම ආකාරයෙන් චලනය වේ: සන්සුන් සහ සැලසුම් කළ.',
    },
    anim: {
      title: 'Highlights එකින් එක පෙන්වන්න',
      steps: ['**Highlights** හි, bullets box එකේ දාරය click කරන්න.', '**Animations** tab එකේ **Fade** තෝරන්න.', '**Effect Options › By Paragraph** click කරන්න.'],
      hints: ['Bullets අසල 1, 2, 3 අංක සහිත tags දිස් වේ.', 'එය බැලීමට show එකේ slide එක play කරන්න.'],
      success: 'Audience එක ඉදිරියට කියවනවා වෙනුවට ඔබ සිටින කරුණට සවන් දෙයි.',
    },
    notes: {
      title: 'Summary සඳහා speaker notes ලියන්න',
      steps: ['**Summary** select කර notes pane එක විවෘත කරන්න (status bar එකේ **Notes**).', 'ඔබ කියන විස්තර type කරන්න: output සංඛ්‍යාව, target සපුරාගත් lines, සහ L02 අඩු වූයේ ඇයි කියා.'],
      hints: ['සංඛ්‍යා සමඟ වචන 12 ක් හෝ ඊට වැඩි.', 'Script එකක් නොව prompts: කෙටි වාක්‍ය ඛණ්ඩ හොඳයි.'],
      success: 'සංඛ්‍යා ඔබේ notes වල ඇති නිසා slide එක කෙටියෙන් තබා ගත හැක.',
    },
    coach: {
      title: 'Speaker Coach සමඟ rehearse කරන්න',
      steps: ['**Slide Show › Rehearse with Coach** click කරන්න.', 'අවම වශයෙන් slides තුනක් හරහා කතා කරන්න (ඉදිරියට යාමට Right arrow).', '[[Esc]] ඔබා report එක කියවන්න.'],
      hints: ['මෙම පුහුණුවේදී කිසිවක් record නොවේ.', 'සෑම සැබෑ ඉදිරිපත් කිරීමකටම පෙර එක් වරක් rehearse කරන්න.'],
      success: 'Report එක වැඩ කළ යුතු දේ පෙන්වයි: වරකට එක දෙයක්.',
    },
    present: {
      title: 'එය ඉදිරිපත් කර keys පුහුණු වන්න',
      steps: [
        '**Slide Show › From Beginning** click කරන්න.',
        '**Right arrow** මගින් ඉදිරියට සහ **Left arrow** මගින් ආපසු යන්න.',
        'Slide 5 වෙත පැනීමට [[5]] type කර ඉන්පසු [[Enter]] ඔබන්න.',
        'කළු තිරයක් සඳහා [[B]] ඔබන්න, ඉන්පසු නැවත [[B]].',
        'අවසන් කිරීමට [[Esc]] ඔබන්න.',
      ],
      hints: ['කළු තිරය සියලු අවධානය ඔබ වෙත යොමු කරයි.', 'මේ සියල්ල එක show එකකදී: ඔබ කලින් අවසන් කළා නම් නැවත ආරම්භ කරන්න.'],
      success: 'Mouse එක නොමැතිව ඔබට show එක තුළ ගමන් කළ හැක.',
    },
  },
  msgs: PPT_MSGS,
};

export default p4;
