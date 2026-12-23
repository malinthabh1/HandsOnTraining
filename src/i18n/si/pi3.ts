import type { ModuleSi } from '../course';
import { PPTI_MSGS } from './ppti-msgs';

const pi3: ModuleSi = {
  title: 'Animation සහ interactivity',
  tagline: 'Morph, Animation Pane, triggers, Zoom menus සහ links',
  learn: [
    {
      title: 'Morph',
      body: [
        '1. [[Ctrl + D]] මගින් slide එක duplicate කරන්න.',
        '2. පිටපතේ objects ගෙන යන්න, ප්‍රමාණය හෝ වර්ණය වෙනස් කරන්න.',
        '3. පිටපතේ: **Transitions › Morph**. තත්පර 0.5 ත් 1.5 ත් අතර තබන්න.',
        '**Effect Options**: Objects, Words හෝ Characters.',
      ],
      tip: 'වෙනස් shapes දෙකක්ද? Selection Pane එකේ දෙකටම !! වලින් ආරම්භ වන එකම නම දෙන්න. එවිට Morph ඒවා සැමවිටම ගළපයි.',
    },
    {
      title: 'Animation Pane',
      table: {
        head: ['කොටස', 'එය කරන දේ'],
        rows: [
          ['On Click', 'ඔබේ click එක එනතුරු රැඳේ'],
          ['With Previous', 'කලින් එක සමඟම play වේ'],
          ['After Previous', 'කලින් එක අවසන් වූ විට ඉබේම play වේ'],
          ['Duration සහ Delay', 'කොපමණ වේලා ගනීද, කොපමණ වේලා රැඳේද'],
          ['Trigger', 'එක් object එකක් click කළ විට play වේ'],
          ['Animation Painter', 'Animation එකක් වෙනත් object එකකට copy කරයි'],
        ],
      },
      tip: 'Entrance පෙන්වයි, emphasis අවධානය ගනී, exit ඉවත් කරයි. සෑම animation එකකටම එක් අදහසක්, සැරසිල්ලට කිසිදා නොවේ.',
    },
    {
      title: 'Zoom',
      body: [
        '**Summary Zoom** සෑම section එකකටම tile එකක් සහිත menu slide එකක් සාදයි. Section එක පෙන්වීමට tile එකක් click කරන්න, ඉන්පසු ඔබ menu එකට ආපසු එයි.',
        '**Section Zoom** එක් section එකකට පනී. **Slide Zoom** එක් slide එකකට පනී.',
        'Tiles සජීවීයි: slides වෙනස් වන විට ඒවාද වෙනස් වේ.',
      ],
    },
    {
      title: 'Links සහ backup slides',
      body: [
        '[[Ctrl + K]] › **Place in This Document** slide එකකට link කරයි. Link එකකට Excel file එක හෝ web page එකක්ද විවෘත කළ හැක.',
        '**Action buttons** ඊළඟ slide එකට, ආපසු හෝ මුලට යයි.',
        'විස්තර slides අවසානයේ hide කර ඒවාට link කරන්න. කවුරුන් හෝ ඇසූ විට පමණක් ඒවා පෙන්වන්න.',
      ],
    },
    {
      title: 'Sections',
      body: ['Slide එකක් right-click කරන්න › **Add Section**. විෂය හෝ ඉදිරිපත් කරන්නා අනුව sections නම් කරන්න. දළ දසුනක් සඳහා ඒවා හකුළන්න, සියලු slides ගෙන යාමට section එක ගෙන යන්න.'],
    },
  ],
  tasks: {
    sections: {
      title: 'Sections තුනක් සාදන්න',
      steps: ['**The month in three numbers** right-click කරන්න › **Add Section**, නම `Results`.', '**Issues and actions** right-click කරන්න › **Add Section**, නම `Issues`.', '**Plan for December** right-click කරන්න › **Add Section**, නම `Plan`.'],
      hints: ['Section Home tab එකේද ඇත.', 'Section එකක් ආරම්භ වන්නේ ඔබ right-click කරන slide එකෙන්.'],
      success: 'Deck එකට ව්‍යුහයක් ඇත, Zoom ට එය භාවිත කළ හැක.',
    },
    morph: {
      title: 'Morph මගින් card එකක් විශාල කරන්න',
      steps: ['**The month in three numbers** thumbnail එක click කර [[Ctrl + D]] ඔබන්න.', 'පිටපතේ **6.5 h** card එක බෙහෙවින් විශාල කර එහි මාතෘකාව `Downtime was the problem` ලෙස වෙනස් කරන්න.', 'පිටපතේ: **Transitions › Morph**, කාලය තත්පර **1**.'],
      hints: ['Morph දෙන්නේ පළමු slide එකට නොව දෙවැන්නටයි.', 'අනෙක් cards කුඩා කිරීමට හෝ ඉවතට ගෙන යාමට පුළුවන්.'],
      success: 'Card එක තමන්ගේම කතාවක් බවට පත් වේ.',
    },
    match: {
      title: 'වෙනස් shapes දෙකක් ගළපන්න',
      steps: ['**Issues and actions** හි “6.5 h” කුඩා rectangle එකක් ඇත. ඊළඟ slide එකේ විශාල circle එකක් ඇත. [[Alt + F10]] මගින් Selection Pane එක විවෘත කරන්න.', 'Shapes දෙකම `!!Downtime` ලෙස නම් කරන්න.', 'Circle එක ඇති slide එකට **Morph** transition එක දෙන්න.'],
      hints: ['Slides දෙකේම නම හරියටම එක ලෙස type කරන්න.', 'නම නැතිව circle එක fade වී පමණක් පෙනේ.'],
      success: 'නම් ගැළපෙන නිසා rectangle එක circle එක බවට හැරේ.',
    },
    pane: {
      title: 'එක් click එකක්, පියවර තුනක්',
      steps: ['**Three steps to a faster changeover** හි shape 1 ට **Fade** animation එක දෙන්න.', '**Animation Painter** click කර, ඉන්පසු shape 2 click කරන්න. Shape 3 සඳහාද එසේම කරන්න.', '**Animation Pane** එකේ අනුපිළිවෙළ 1, 2, 3 දැයි බලන්න. Shapes 2 සහ 3, 0.5 ක **Delay** එකක් සමඟ **After Previous** කරන්න.'],
      hints: ['Start, Duration හෝ Delay වෙනස් කිරීමට පෙර shape එකක් select කරන්න.', 'Pane එකේ ඊතල animation එකක් කලින් හෝ පසුව වන සේ ගෙන යයි.'],
      success: 'එක් click එකකින් මුළු ක්‍රියාවලියම පියවරෙන් පියවර play වේ.',
    },
    trigger: {
      title: 'Trigger එකකින් පිළිතුර පෙන්වන්න',
      steps: ['**Which line lost the most time?** හි **පිළිතුරු** box එකට **Appear** animation එක දෙන්න.', '**Trigger › On Click of** › **Show answer** button එක.'],
      hints: ['Button එක නොව පිළිතුරු box එක select කරන්න.', 'ලැයිස්තුවේ නම් Selection Pane එකේ නම් වේ.'],
      success: 'ඔබ button එක click කරන තෙක් පිළිතුර රැඳී සිටී.',
    },
    chartanim: {
      title: 'Chart එක bar එකින් bar එක පෙන්වන්න',
      steps: ['**L02 missed target by 9.5%** හි chart එකට **Fade** animation එක දෙන්න.', '**Animations › Effect Options › By Category**.'],
      hints: ['මුලින්ම chart එක select කර animation එක තෝරන්න.'],
      success: 'එක් වරකට එක් line එකක් ගැන කතා කළ හැක.',
    },
    zoom: {
      title: 'Summary Zoom මගින් menu එකක් සාදන්න',
      steps: ['**Insert › Zoom › Summary Zoom**.', 'සෑම section එකකම පළමු slide එක tick වී ඇත. **Title slide එක untick කර**, ඉන්පසු **Insert**.', 'අලුත් slide එකට `What do you want to see?` මාතෘකාව දෙන්න.'],
      hints: ['මුලින්ම sections තුන සාදන්න.'],
      success: 'Menu slide එකක්: අනුපිළිවෙළ තෝරන්නේ ප්‍රේක්ෂකයින්.',
    },
    link: {
      title: 'Backup slide එකක් hide කර එයට link කරන්න',
      steps: ['අවසාන slide එක backup එකකි. එය right-click කරන්න › **Hide Slide**.', '**L02 missed target by 9.5%** හි **See the stops by day** box එක select කරන්න. [[Ctrl + K]] › **Place in This Document** › backup slide එක.', 'Backup slide එකට **Insert › Action Buttons › Go Home** හෝ ආපසු link එකක් එක් කරන්න.'],
      hints: ['Hide කළ slide එකක් show එකේ මඟ හැරේ, නමුත් link එකකට එය විවෘත කළ හැක.', 'මුළු box එකම select වන සේ එහි දාරය click කරන්න.'],
      success: 'කවුරුන් හෝ ඇසූ විට විස්තරය සූදානම්, නැත්නම් බාධාවක් නොවේ.',
    },
    run: {
      title: 'Show එකේ menu එක උත්සාහ කරන්න',
      steps: ['[[F5]] ඔබා menu slide එකට යන්න.', 'Tile එකක් click කරන්න. **නැවත menu එකට** එනතුරු එහි slides හරහා යන්න.', 'තවත් tile එකක් click කර, ඉන්පසු [[Esc]] ඔබන්න.'],
      hints: ['Section එක හරහා යාමට Right arrow භාවිත කරන්න.', 'Section එකේ අවසාන slide එකෙන් පසු තවත් පියවරකින් menu එකට ආපසු යයි.'],
      success: 'ඔබට ඕනෑම අනුපිළිවෙළකින් ඉදිරිපත් කළ හැක.',
    },
    quiz: {
      title: 'පරීක්ෂාව: Morph සහ Zoom',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['පාඩමේ !! ගැන ඉඟිය කියවන්න.'],
      success: 'පැහැදිලි කරන චලනය, ඔබට හසුරුවිය හැකි deck එකක්.',
      quiz: [
        { q: 'Morph මගින් circle එකක් fade වී පෙනේ, නමුත් ඔබට අවශ්‍ය square එක එය බවට හැරීමටයි. ඔබ කරන්නේ කුමක්ද?', options: ['දෙකටම !! වලින් ආරම්භ වන එකම නම දීම', 'Transition එක දිගු කිරීම', 'ඒවා group කිරීම'], why: 'එකම !!නම නිසා Morph ඒවා එක් object එකක් ලෙස සලකයි.' },
        { q: 'රැස්වීමේදී මාතෘකා අනුපිළිවෙළ තේරීමට කළමනාකරුවන්ට අවශ්‍යයි. වැඩියෙන්ම උදවු වන්නේ කුමක්ද?', options: ['දිගු agenda එකක්', 'Summary Zoom', 'තවත් transitions'], why: 'සෑම tile එකක්ම section එකක් විවෘත කර ඔබව menu එකට ආපසු ගෙන එයි.' },
      ],
    },
  },
  msgs: PPTI_MSGS,
};

export default pi3;
