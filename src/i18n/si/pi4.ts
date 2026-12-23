import type { ModuleSi } from '../course';
import { PPTI_MSGS } from './ppti-msgs';

const pi4: ModuleSi = {
  title: 'වෘත්තීය ලෙස ඉදිරිපත් කිරීම',
  tagline: 'Presenter View, custom shows, timings, recording සහ export',
  learn: [
    {
      title: 'Presenter View',
      body: ['ඔබට notes, ඊළඟ slide එක සහ timer එකක් පෙනේ. ප්‍රේක්ෂකයින්ට පෙනෙන්නේ slide එක පමණයි. **Slide Show › Monitor** ඔවුන්ගේ තිරය තෝරයි. තිර මාරු වී ඇත්නම් **Swap displays** භාවිත කරන්න.'],
      keys: ['Presenter View හි ආරම්භ කරන්න', 'සියලු slides බලන්න, ඉන්පසු ඕනෑම එකකට පනින්න', 'Pen', 'Laser pointer', 'Pen ලකුණු මකන්න', 'කළු හෝ සුදු තිරය', 'Subtitles on හෝ off'],
      tip: 'Subtitles ඔබ කියන දේ පෙන්වයි, වෙනත් භාෂාවකින් වුවද.',
    },
    {
      title: 'එක් deck එකක්, ප්‍රේක්ෂක කණ්ඩායම් බොහොමයක්',
      body: [
        '**Custom Slide Show › New**: slides තෝරා පිළිවෙළකට තබන්න. හොඳ නම් එය කා සඳහාදැයි කියයි: “Management – 10 min”.',
        '**Set Up Slide Show**: show එක loop කරන්න, timings භාවිත කරන්න, නැත්නම් නිෂ්පාදන බිමේ තිරයකට **kiosk** mode. Kiosk mode හි click එකකින් කිසිවක් නොවේ.',
        '**Rehearse Timings** සෑම slide එකකම කාලය තබා ගනී, එබැවින් slides ඉබේම ඉදිරියට යයි.',
      ],
    },
    {
      title: 'Record කිරීම',
      body: [
        '**Record › From Beginning** ඔබේ හඬ සහ camera එක slide එකින් slide එක record කරයි.',
        'එක් slide එකක වැරදීමක්ද? එම recording එක **Clear** කර එම slide එක පමණක් නැවත record කරන්න.',
        '**Cameo** ඔබේ සජීවී camera එක slide එක තුළම තබයි.',
      ],
      tip: 'Headset එකක්, නිස්කලංක කාමරයක් සහ සෑම slide එකකටම විනාඩි දෙකකට අඩු කාලයක් භාවිත කරන්න.',
    },
    {
      title: 'Teams හි ඉදිරිපත් කිරීම',
      body: [
        'රැස්වීමේදී **Share › PowerPoint Live**. ඔබට ඔබේ notes සහ slides පෙනේ. අනෙක් අයට පැහැදිලි slides පෙනේ, තිරය share කරනවාට වඩා අඩු data ප්‍රමාණයක් වැය වේ.',
        '**Standout** ඔබේ slides ඉදිරියෙන් ඔබව පෙන්වයි.',
      ],
    },
    {
      title: 'කුමන export එකද?',
      table: {
        head: ['Export', 'භාවිත කරන්නේ'],
        rows: [
          ['Video (MP4)', 'පුහුණුව, සහ පසුව නරඹන අය'],
          ['PDF', 'කියවීමට පමණයි'],
          ['Word හි handouts', 'Edit කළ හැකි notes'],
          ['PNG පින්තූර', 'Posts, intranet සහ e-mail'],
          ['Animated GIF', 'Loop වන කෙටි චලනය වන පින්තූරයක්'],
        ],
      },
      tip: 'බොහෝ පුහුණු videos සඳහා Full HD (1080p) ප්‍රමාණවත්.',
    },
  ],
  tasks: {
    setup: {
      title: 'රැස්වීම් කාමරය සූදානම් කරන්න',
      steps: ['**Slide Show** tab එකේ **Monitor** එක **Monitor 2 (Projector)** කරන්න.', '**Use Presenter View** tick කර තබන්න.', '**Subtitles** ඔබේ ප්‍රේක්ෂකයින් කියවන භාෂාවකට සකසන්න.'],
      hints: ['Settings තුනම ඇත්තේ Slide Show tab එකේ දකුණු කෙළවරේ.'],
      success: 'ඔබේ notes laptop එකේ රැඳේ, slides projector එකට යයි.',
    },
    practise: {
      title: 'Presenter View හි පුහුණු වන්න',
      steps: ['[[Alt + F5]] ඔබන්න.', '[[G]] ඔබා ඕනෑම slide එකකට පැනීමට එය click කරන්න.', '[[Ctrl + P]] ඔබා slide එක මත අඳින්න. එය මැකීමට [[E]] ඔබන්න.', 'කළු තිරයකට [[B]] ඔබා නැවත [[B]] ඔබන්න. [[Esc]] මගින් අවසන් කරන්න.'],
      hints: ['සියල්ල එකම show එකේ කරන්න.', 'Slide එකට යටින් ඇති buttons යතුරු කරන දේම කරයි.', 'Pen එක on නම්, පළමු Esc එකෙන් pen එක ඉවත් වේ.'],
      success: 'Mouse එක වැඩිය අල්ලන්නේ නැතිව ඔබ කාමරය පාලනය කරයි.',
    },
    custom: {
      title: 'කළමනාකාරිත්වයට විනාඩි 10 ක show එකක්',
      steps: ['**Custom Slide Show › New**. එය `Management – 10 min` ලෙස නම් කරන්න.', 'Slides තුනක් එක් කරන්න: **The month in three numbers**, **L02 missed target by 9.5%** සහ **Plan for December**.', '**OK**, ඉන්පසු **Show** click කර, එය හරහා යන්න.'],
      hints: ['වම් පැත්තේ slides tick කර, ඉන්පසු Add click කරන්න.', 'Up සහ Down අනුපිළිවෙළ වෙනස් කරයි.'],
      success: 'එක් file එකක්, සෑම ප්‍රේක්ෂක කණ්ඩායමක්ම අවශ්‍ය දේ දකී.',
    },
    kiosk: {
      title: 'නිෂ්පාදන බිමේ තිරය සූදානම් කරන්න',
      steps: ['**Rehearse Timings**: සියලු slides හරහා ගොස්, timings save කිරීමට **Yes** පිළිතුරු දෙන්න.', '**Set Up Slide Show**: **Browsed at a kiosk** සහ **Using timings, if present** තෝරන්න.'],
      hints: ['මෙහිදී සෑම slide එකකටම තත්පර කිහිපයක් ප්‍රමාණවත්.', 'Kiosk mode ඔබ වෙනුවෙන් loop එක on කරයි.'],
      success: 'Deck එක දවස පුරා ඉබේම ක්‍රියා කරයි, කිසිවෙකුට click එකකින් එය නැවැත්විය නොහැක.',
    },
    record: {
      title: 'Slides දෙකක් record කර, එකක් නැවත කරන්න',
      steps: ['**Record › From Beginning**. **Camera** on කර තබා රතු button එක click කරන්න.', 'Slides 1 සහ 2 හරහා කතා කර (Right arrow), ඉන්පසු නවත්වා **Edit** click කරන්න.', 'Slide 2 හි වැරදීමක් වුණා: **Clear Video › Clear Recording on Current Slide**, ඉන්පසු එය නැවත record කිරීමට **From Current Slide**.'],
      hints: ['මෙම පුහුණුවේදී ඔබේ camera සහ microphone භාවිත නොවේ.', 'Clear කිරීමට පෙර slide 2 click කරන්න.'],
      success: 'නැවත මුල සිට පටන් නොගෙන ඔබ එක් slide එකක් නිවැරදි කරයි.',
    },
    cameo: {
      title: 'ඔබේ camera එක slide එකට දමන්න',
      steps: ['Title slide එකේ: **Insert › Cameo**.', 'එය කොනක පෙනේ. එය text කිසිවක් වසන්නේ නැතැයි බලන්න, නැත්නම් හොඳ තැනකට drag කරන්න.'],
      hints: ['Cameo Record tab එකේද ඇත.'],
      success: 'කතා කරන්නේ කවුදැයි ඔබ තෝරාගත් තැනක පෙනේ.',
    },
    export: {
      title: 'Video එකක් සහ handouts export කරන්න',
      steps: ['**File › Export: Create a Video**: **Full HD (1080p)**, **Use Recorded Timings and Narrations**.', '**File › Export: Create Handouts**: **Notes next to slides**.'],
      hints: ['මුලින්ම යමක් record කරන්න, නැත්නම් timings තේරීම අළු පාටයි.', 'මෙම පුහුණුවේදී file එකක් සෑදෙන්නේ නැත.'],
      success: 'රැස්වීමට නොපැමිණි අයට video එකක්, පැමිණි අයට notes.',
    },
    quiz: {
      title: 'පරීක්ෂාව: නිවැරදි ආකාරයට බෙදා ගන්න',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['පාඩමේ export table එක බලන්න.'],
      success: 'සෑම ප්‍රේක්ෂක කණ්ඩායමකටම ගැළපෙන format එක.',
      quiz: [
        { q: 'ඔබ Teams රැස්වීමක ඉදිරිපත් කරයි. ඔබට notes සහ ප්‍රේක්ෂකයින්ට පැහැදිලි slides දෙන්නේ කුමක්ද?', options: ['මුළු තිරයම share කිරීම', 'PowerPoint Live', 'Chat එකේ file එක යැවීම'], why: 'ඔබට notes සහ thumbnails පෙනේ. ඔවුන්ට ඉහළ ගුණත්වයෙන් slides පෙනේ.' },
        { q: 'Handout එක Word හි edit කිරීමට හැකි විය යුතුයි. ඔබ භාවිත කරන export එක කුමක්ද?', options: ['PDF', 'Create Handouts', 'Animated GIF'], why: 'Create Handouts මගින් slides සහ notes Word document එකකට යවයි.' },
      ],
    },
  },
  msgs: PPTI_MSGS,
};

export default pi4;
