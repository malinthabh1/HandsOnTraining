import type { ModuleSi } from '../course';
import { PC_MSGS } from './pc-msgs';

const d2: ModuleSi = {
  title: 'Windows සමඟ වැඩ කිරීම',
  tagline: 'Start සහ search, taskbar එක, windows සහ Snap, Quick Settings සහ Settings',
  learn: [
    {
      title: 'Start සහ search',
      body: [
        '**Windows key** (⊞) ඔබන්න නැත්නම් **Start** click කර, type කිරීම අරඹන්න: ඔබ type කරන අතරතුර Windows, apps, settings සහ files search කරයි. හොඳම ගැළපීම විවෘත කිරීමට [[Enter]] ඔබන්න.',
        'Start හි **Pinned** apps සහ **Recommended** files පෙන්වයි. **All** සෑම app එකක්ම ලැයිස්තුගත කරයි. **Pin to taskbar** හෝ **Pin to Start** සඳහා app එකක් right-click කරන්න.',
      ],
      tip: 'Menus හරහා සෙවීමට වඩා type කිරීම ඉක්මන්ය: ⊞, අකුරු කිහිපයක්, Enter.',
    },
    {
      title: 'Windows: minimise, maximise සහ close කිරීම',
      body: [
        'සෑම window එකකටම ඉහළ-දකුණේ buttons තුනක් ඇත: **–** minimise (taskbar එකේ සඟවන්න), **☐** maximise (තිරය පුරවන්න) සහ **×** close.',
        'Window එකක් ගෙනයාමට **title bar** එක drag කරන්න. Maximise හෝ restore කිරීමට title bar එක double-click කරන්න. ප්‍රමාණය වෙනස් කිරීමට දාරයක් හෝ කෙළවරක් drag කරන්න.',
        'Window එක ආපසු ගෙන ඒමට, නැත්නම් එය දැනටමත් ඉදිරියෙන් ඇත්නම් minimise කිරීමට, taskbar එකේ app එක click කරන්න.',
      ],
    },
    {
      title: 'Snap සහ මාරු වීම',
      body: [
        '**Snap** මගින් windows එක ළඟ එක තබයි. Maximise button එක මතට mouse එක ගෙනගොස් භාගයක් තෝරන්න, [[Win + Left]] හෝ [[Win + Right]] ඔබන්න, නැත්නම් window එකක් තිරයේ දාරයට drag කරන්න.',
        '[[Alt + Tab]] windows අතර මාරු කරයි: Alt ඔබාගෙන, ඔබට අවශ්‍ය එක තෝරන තුරු Tab ඔබා, අත්හරින්න. තිරයේ keyboard එකේ: Alt click කර, Tab click කර (ගෙනයාමට නැවත), ඉන්පසු මාරු වීමට Alt click කරන්න.',
        '**Task view** ([[Win + Tab]]) ඔබේ සියලු windows පෙන්වන අතර, අමතර desktops හැදීමට ඉඩ දෙයි.',
      ],
      keys: ['Window එක වම් හෝ දකුණු භාගයට snap කිරීම', 'Maximise කිරීම, නැත්නම් restore කර minimise කිරීම', 'Windows මාරු කිරීම', 'Desktop එක පෙන්වීම', 'Task view'],
    },
    {
      title: 'Quick Settings සහ Settings',
      body: [
        '**Quick Settings** ([[Win + A]], නැත්නම් taskbar එකේ Wi-Fi, volume සහ battery click කරන්න) හි Wi-Fi, Bluetooth, Airplane mode, Battery saver සහ Night light සඳහා tiles ද, brightness සහ volume සඳහා sliders ද ඇත.',
        '**Settings** ([[Win + I]]) හි අනෙක් සියල්ල ඇත. එහි search box එක, නැත්නම් වම් පැත්තේ pages භාවිත කරන්න: System (display, sound), Bluetooth & devices (printers), Network, Privacy & security, Windows Update.',
      ],
      tip: 'Teams call එකකට පෙර Settings › System › Sound පරීක්ෂා කරන්න: නිවැරදි microphone සහ speakers විශාල වෙනසක් කරයි.',
    },
  ],
  tasks: {
    search: {
      title: 'Search මගින් Edge විවෘත කරන්න',
      steps: ['Windows key එක ඔබන්න: තිරයේ keyboard එකේ ⊞ දෙවරක් click කරන්න. නැත්නම් **Start** click කරන්න.', '`edge` type කර [[Enter]] ඔබන්න.'],
      hints: ['ඔබ type කරන අතරතුර Start හි search box එක පිරේ.', 'නැත්නම් taskbar එකේ Search click කරන්න.'],
      success: 'Windows key, type, Enter: ඕනෑම දෙයක් විවෘත කිරීමට ඉක්මන්ම ක්‍රමය.',
    },
    pin: {
      title: 'Notepad, taskbar එකට pin කරන්න',
      steps: ['Start විවෘත කර `notepad` type කරන්න.', '**Notepad** right-click කර **Pin to taskbar** තෝරන්න.'],
      hints: ['Search results, Pinned හෝ All හි ඇති app එක right-click කරන්න.', 'Pin කළ apps වසා ඇති විටද taskbar එකේ රැඳේ.'],
      success: 'ඔබ දිනපතා භාවිත කරන apps එක click එකකින් ලඟා විය හැකි සේ pin කරන්න.',
    },
    minmax: {
      title: 'Window එකක් maximise, minimise කර ආපසු ගෙනෙන්න',
      steps: ['Edge window එකේ **☐** (maximise) click කරන්න.', '**–** (minimise) click කරන්න. Window එක taskbar එකේ සැඟවේ.', 'එය ආපසු ගෙන ඒමට taskbar එකේ Edge icon එක click කරන්න.'],
      hints: ['Buttons තුන ඇත්තේ window එකේ ඉහළ-දකුණේ ය.', 'නැත්නම් maximise කිරීමට title bar එක double-click කරන්න.'],
      success: 'Minimise මගින් window එකක් නොවසාම සඟවයි. Taskbar එක එය ආපසු ගෙනෙයි.',
    },
    snap: {
      title: 'Edge සහ File Explorer එක ළඟ එක snap කරන්න',
      steps: ['**File Explorer** විවෘත කරන්න ([[Win + E]], නැත්නම් taskbar එකේ එහි icon එක).', 'Edge එක් භාගයකට snap කරන්න: එහි ☐ button එක මතට mouse එක ගෙනගොස් භාගයක් තෝරන්න, නැත්නම් [[Win + Left]] ඔබන්න.', 'File Explorer අනෙක් භාගයට snap කරන්න.'],
      hints: ['මුලින් window එකක් click කර, ඉන්පසු තිරයේ keyboard එකේ Windows + Left හෝ Right ඔබන්න.', 'Window එකක් එහි title bar එකෙන් තිරයේ දාරයටම drag කළ හැක.'],
      success: 'එක ළඟ එක තිබෙන විට, එක් window එකක කියවමින් අනෙකේ වැඩ කළ හැක.',
    },
    switch: {
      title: 'Windows මාරු කර desktop එක පෙන්වන්න',
      steps: ['අනෙක් window එකට මාරු වීමට [[Alt + Tab]] ඔබන්න. තිරයේ keyboard එකේ: Alt, Tab, ඉන්පසු නැවත Alt.', 'Desktop එක පෙන්වීමට [[Win + D]] ඔබන්න, windows ආපසු ගෙන ඒමට නැවත ඔබන්න.'],
      hints: ['Alt ඔබාගෙන සිටින විට, සෑම Tab එකක්ම ඊළඟ window එකට ගෙනයයි.', 'නැත්නම් desktop එක පෙන්වීමට taskbar එකේ දකුණු කෙළවරේම ඇති සිහින් තීරුව click කරන්න.'],
      success: 'මාරු වීමට Alt + Tab, desktop එක බැලීමට Windows + D.',
    },
    quick: {
      title: 'Quick Settings භාවිත කරන්න',
      steps: ['Taskbar එකේ දකුණේ ඇති Wi-Fi, volume සහ battery click කරන්න, නැත්නම් [[Win + A]] ඔබන්න.', '**Bluetooth** off කර **Night light** on කරන්න.'],
      hints: ['නිල් tile එකක් on, සුදු tile එකක් off වේ.', 'මාරු කිරීමට tile එකක් click කරන්න.'],
      success: 'Quick Settings: ඔබට වැඩිපුරම අවශ්‍ය switches, clicks දෙකක් දුරින්.',
    },
    settings: {
      title: 'අකුරු ප්‍රමාණය සහ microphone එක වෙනස් කරන්න',
      steps: ['**Settings** විවෘත කරන්න ([[Win + I]]).', '**System › Display** හි **Scale** එක **125%** ලෙස සකසන්න.', '**System › Sound** හි input එක **Headset microphone (USB Headset)** ලෙස සකසන්න.'],
      hints: ['නැත්නම් Settings හි search box එකේ display හෝ microphone type කරන්න.', 'Scale සහ input device යනු drop-down lists වේ.'],
      success: 'විශාල අකුරු ඔබේ ඇස්වලට පහසුයි, නිවැරදි microphone එක Teams calls පැහැදිලි කරයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: windows සමඟ වැඩ කිරීම',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['ඔබ දැන් භාවිත කළ shortcuts ගැන සිතන්න.'],
      success: 'Snap, මාරු වීම, desktop එක පෙන්වීම සහ settings වෙනස් කිරීම: දිනපතා Windows චලන.',
      quiz: [
        {
          q: 'ඔබට Edge සහ Excel file එකක් එක ළඟ එක අවශ්‍යයි. ඉක්මන්ම ක්‍රමය කුමක්ද?',
          options: ['එක් එක් window එකේ දාර අතින් drag කිරීම', 'ඒවා snap කිරීම: එකක Windows + Left, අනෙකේ Windows + Right', 'එකක් minimise කිරීම'],
          why: 'Snap මගින් windows හරියටම භාග වලට දමයි. Windows + Left/Right, maximise button එකේ Snap layouts, නැත්නම් window එකක් තිරයේ දාරයට drag කරන්න.',
        },
        {
          q: 'ඔබේ තිරය windows වලින් පිරී ඇති අතර desktop එකේ ඇති file එකක් ඔබට අවශ්‍යයි. ඔබ ඔබන්නේ කුමක්ද?',
          options: ['Windows + D', 'Alt + F4', 'Ctrl + W'],
          why: 'Windows + D, desktop එක පෙන්වීමට සෑම window එකක්ම සඟවයි. ඒ සියල්ල ආපසු ගෙන ඒමට නැවත ඔබන්න.',
        },
        {
          q: 'අකුරු පහසුවෙන් කියවීමට තරම් විශාල නැත. එය වෙනස් කරන්නේ කොතැනින්ද?',
          options: ['Settings › System › Display › Scale', 'Quick Settings › Night light', 'Settings › Bluetooth & devices'],
          why: 'Scale මගින් අකුරු, apps සහ අනෙක් සියල්ල විශාල කරයි. Night light මගින් වර්ණ උණුසුම් කරයි පමණි.',
        },
      ],
    },
  },
  msgs: PC_MSGS,
};

export default d2;
