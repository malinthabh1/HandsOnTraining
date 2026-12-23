import type { ModuleSi } from '../course';
import { PPTI_MSGS } from './ppti-msgs';

const pi1: ModuleSi = {
  title: 'Slide Master සහ templates',
  tagline: 'Logo, වර්ණ, fonts සහ layouts එක් තැනක, template එකක් ලෙස save කර',
  learn: [
    {
      title: 'Desktop app එකේ වැඩ කරන්න',
      body: ['එකට slides ලිවීමට PowerPoint for the web හොඳයි. මෙම පාඨමාලාව **desktop app** එකේ features භාවිත කරයි. **Open in Desktop App** එම file එකම විවෘත කරයි, එය OneDrive හි රැඳේ.'],
      table: {
        head: ['PowerPoint for the web', 'Desktop app'],
        rows: [
          ['Layouts, themes, Designer, පින්තූර', 'Slide Master සහ ඔබේම layouts'],
          ['Transitions සහ animations', 'Charts, Zoom, custom shows'],
          ['Comments, එකට වැඩ කිරීම, Speaker Coach', 'Presenter View, recording, video export'],
        ],
      },
    },
    {
      title: 'Slide Master',
      body: [
        '**View › Slide Master**. ඉහළම slide එක **master** එකයි: සියල්ල සඳහා fonts, වර්ණ, logo සහ footer.',
        'එයට පහළින් ඇත්තේ **layouts**, එනම් New Slide එකෙන් ඔබ තෝරන slide වර්ග. Layout එකක් වෙනස් කළොත්, වෙනස් වන්නේ එය භාවිත කරන slides පමණයි.',
        'Logo එක master එකේ ඇති විට කිසිවෙකුට එය වැරදීමකින් ගෙන යා නොහැක. **Close Master View** ඔබව ආපසු ගෙන යයි.',
      ],
      tip: 'Home › Reset මගින් slide එකක placeholders එහි layout එකේ ඇති තැන්වලටම ආපසු යයි.',
    },
    {
      title: 'ඔබේම layouts',
      body: [
        '**Insert Layout**, ඉන්පසු එය භාවිත කළ යුත්තේ කවදාදැයි අනෙක් අය දැන ගන්නා සේ **Rename** කරන්න.',
        '**Insert Placeholder** පිරවීමට box එකක් එක් කරයි: Content, Text, Picture, Chart හෝ Table.',
        'කිසිවෙකු භාවිත නොකරන layouts මකන්න. හොඳ නම් සහිත layouts ස්වල්පයකින් තේරීම පහසුයි.',
      ],
    },
    {
      title: 'Theme වර්ණ සහ fonts',
      body: [
        '**Colors › Customize Colors** මගින් accents හය සකසයි. Charts, tables සහ SmartArt ඒවා ඉබේම භාවිත කරයි.',
        '**Fonts › Customize Fonts** මගින් heading font එකක් සහ body font එකක් සකසයි. සෑම PC එකකම ඇති fonts භාවිත කරන්න.',
        '**Home › Replace › Replace Fonts** මුළු deck එකේම නොගැළපෙන font එකක් මාරු කරයි.',
      ],
    },
    {
      title: 'එය template එකක් ලෙස බෙදා ගන්න',
      body: [
        '**File › Save As › PowerPoint Template (*.potx)**. එවිට සෑම අලුත් deck එකක්ම පිරිසිදු පිටපතකින් ආරම්භ වේ.',
        'සැමට අලුත්ම version එක තිබෙන සේ එය shared library එකක තබන්න.',
        'පැරණි deck එකකට: **Design › Browse for Themes**, ඉන්පසු slides Reset කරන්න.',
      ],
    },
  ],
  tasks: {
    logo: {
      title: 'Logo එක master එකට දමන්න',
      steps: ['**View › Slide Master**, ඉන්පසු ලැයිස්තුවේ **ඉහළම slide එක** click කරන්න.', '**Insert › Pictures**, ඉන්පසු **Company logo**.', 'එය කුඩා කර කොනකට drag කරන්න.'],
      hints: ['ප්‍රමාණය වෙනස් කිරීමට කොන් handle එකක් drag කරන්න.', 'Logo එක text කිසිවක් වසන්නේ නැතැයි බැලීමට layouts කිහිපයක් click කරන්න.'],
      success: 'එක් logo එකක්, සෑම slide එකකම. කිසිවෙකුට එය වැරදීමකින් ගෙන යා නොහැක.',
    },
    colors: {
      title: 'සමාගමේ වර්ණ සකසන්න',
      steps: ['**Slide Master** tab එකේ: **Colors › Customize Colors**.', 'Accent 1: `#1F4E79`. Accent 2: `#ED7D31`. **Save** click කරන්න.'],
      hints: ['වර්ණය අසල ඇති box එකේ code එක type කරන්න.', 'එම menu එකම Design tab එකේද ඇත.'],
      success: 'දැන් සෑම chart, table සහ shape එකක්ම ඔබේ වර්ණවලින් ආරම්භ වේ.',
    },
    fonts: {
      title: 'සමාගමේ fonts සකසන්න',
      steps: ['**Fonts › Customize Fonts**.', 'Heading font: **Georgia**. Body font: **Calibri**. **Save** click කරන්න.'],
      hints: ['Slide Master tab එකේ Colors අසල Fonts ඇත.'],
      success: 'මුළු deck එකටම fonts දෙකක්, එක් තැනකින් සකසා ඇත.',
    },
    kpi: {
      title: 'KPI layout එකක් සාදන්න',
      steps: ['**Insert Layout**, ඉන්පසු එය `KPI slide` ලෙස **Rename** කරන්න.', '**Insert Placeholder › Text**, හතර වරක්.'],
      hints: ['සෑම අලුත් placeholder එකක්ම ඊළඟ හිස් තැනට යයි.', 'දෙකක් එකිනෙක වැසෙනවා නම් ඒවා drag කරන්න.'],
      success: 'සෑම මසකම සංඛ්‍යා හතරක් එකම තැනක.',
    },
    takeaway: {
      title: 'Chart layout එකක් සාදන්න',
      steps: ['**Insert Layout**, ඉන්පසු එය `Chart with takeaway` ලෙස **Rename** කරන්න.', '**Chart** placeholder එකක් සහ එය අසලින් පණිවිඩයට **Text** placeholder එකක් එක් කරන්න.'],
      hints: ['Text box එක පටු කර chart එකේ දකුණට drag කරන්න.', 'පළල පමණක් වෙනස් කිරීමට පැති handle එකක් drag කරන්න.'],
      success: 'Chart එකක් සැමවිටම එක් පේළියක පණිවිඩයක් සමඟ එයි.',
    },
    clean: {
      title: 'කිසිවෙකු භාවිත නොකරන layouts මකන්න',
      steps: ['**Comparison** layout එක click කර Slide Master tab එකේ **Delete** ඔබන්න.', '**Two Content** සඳහාද එසේම කරන්න.'],
      hints: ['Layout එකක නම සහ slides එය භාවිත කරනවාද බැලීමට එය මත pointer එක තබන්න.', 'Slide එකක් තවමත් භාවිත කරන layout එකක් PowerPoint තබා ගනී.'],
      success: 'කෙටි ලැයිස්තුවක්, එවිට නිවැරදි layout එක තෝරා ගැනේ.',
    },
    footer: {
      title: 'දිනය සහ slide අංකය එක් කරන්න',
      steps: ['**Insert › Header & Footer**.', '**Date and time**, **Slide number** සහ **Don’t show on title slide** tick කරන්න.', '**Apply to All** click කරන්න.'],
      hints: ['Apply එක් slide එකක් වෙනස් කරයි. Apply to All මුළු deck එකම වෙනස් කරයි.'],
      success: 'Slide අංක ප්‍රශ්න ඇසීමට උදවු වේ: “Slide 4 ට ආපසු යමුද?”',
    },
    repair: {
      title: 'පැරණි slides අලුත්වැඩියා කරන්න',
      steps: ['**Close Master View**. Summary slide එක Comic Sans MS භාවිත කරයි: **Home › Replace › Replace Fonts**, එය **Calibri** වලට මාරු කරන්න.', '**Issues and actions** හි කවුරුන් හෝ boxes ගෙන ගොස් ඇත: **Home › Reset** click කරන්න.'],
      hints: ['මුලින්ම theme fonts සකසන්න, එවිට body font එක Calibri වේ.', 'Reset ක්‍රියා කරන්නේ ඔබ සිටින slide එක මතයි.'],
      success: 'පැරණි slides නැවත template එක අනුගමනය කරයි.',
    },
    potx: {
      title: 'Template එක save කරන්න',
      steps: ['**File › Save As**. එය `Plant review template` ලෙස නම් කරන්න.', 'Save as type: **PowerPoint Template (*.potx)**.'],
      hints: ['Save as type ඇත්තේ file name එකට යටින්.'],
      success: 'ඊළඟ මාසය මෙම file එකෙන් ආරම්භ වේ, දැනටමත් ඔබේ වර්ණවලින්.',
    },
    quiz: {
      title: 'පරීක්ෂාව: master ද slide එකද?',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['ඔබෙන්ම අසන්න: මෙය වෙනස් විය යුත්තේ එක් slide එකකද, සියල්ලේමද?'],
      success: 'එය සෑම slide එකකම නොව, Slide Master එකේ නිවැරදි කරන්න.',
      quiz: [
        { q: 'Logo එක සෑම slide එකකම තිබිය යුතුයි. ඔබ එය තබන්නේ කොහේද?', options: ['සෑම slide එකකම', 'Slide master එකේ', 'Title Only layout එකේ'], why: 'සෑම layout එකක්ම, එනම් සෑම slide එකක්ම, master එක අනුගමනය කරයි.' },
        { q: 'කවුරුන් හෝ slide 4 හි මාතෘකාව අතින් ගෙන ගියා. එය ආපසු තබන්නේ කුමක්ද?', options: ['Home › Reset', 'Slide එක මකා දැමීම', 'Slide Master › Rename'], why: 'Reset මගින් placeholders layout එකේ ඇති තැන්වලට ආපසු යයි.' },
      ],
    },
  },
  msgs: PPTI_MSGS,
};

export default pi1;
