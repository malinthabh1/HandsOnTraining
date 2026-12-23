import type { ModuleSi } from '../course';
import { PC_MSGS } from './pc-msgs';

const d1: ModuleSi = {
  title: 'ආරම්භ කිරීම',
  tagline: 'Sign in වීම සහ lock කිරීම, desktop එක සහ taskbar එක, mouse සහ keyboard, restart කිරීම',
  learn: [
    {
      title: 'ඔබේ වැඩ පරිගණකය',
      body: [
        'මේ පාඨමාලාව browser එකේම ඇති පුහුණු **Windows 11** පරිගණකයක් භාවිත කරයි. මෙහි ඔබ කරන කිසිවක් ඔබේ සැබෑ පරිගණකය වෙනස් නොකරයි, එබැවින් නිදහසේ උත්සාහ කරන්න.',
        'ඔබ sign in වන්නේ **PIN** එකකිනි: ඔබ පමණක් දන්නා කෙටි අංකයක්. පුහුණු PIN එක `1234` වේ. ඔබේ සැබෑ PIN එක හෝ password එක කිසිවෙකු සමඟ, IT සමඟ වුවද, බෙදා නොගන්න.',
      ],
      tip: 'යමක් වැරදුණොත්, Reset මගින් පුහුණු පරිගණකය පාඩමේ ආරම්භයට ගෙන එයි.',
    },
    {
      title: 'තිරයේ keyboard එක',
      body: [
        '**Windows key** (⊞) භාවිත කරන shortcuts browsers වලට අල්ලා ගත නොහැකි අතර, ඔබේ සැබෑ පරිගණකයේ ඒවා එය මත ක්‍රියා කරයි. එබැවින් ඒවා සඳහා පුහුණු පරිගණකයට යටින් ඇති **තිරයේ keyboard එක** භාවිත කරන්න.',
        'එහි ⊞, **Ctrl**, **Alt** සහ **Shift** keys ඔබ ඊළඟ key එක ඔබන තුරු ඔබාගෙනම සිටී. [[Win + L]] සඳහා ⊞ click කර, ඉන්පසු L click කරන්න. Windows key එක පමණක් ඔබීමට ⊞ දෙවරක් click කරන්න.',
        'Browser එක තමන් සඳහාම තබා නොගන්නේ නම්, Ctrl සහ Alt shortcuts ඔබේ සැබෑ keyboard එකෙන්ද ක්‍රියා කරයි.',
      ],
    },
    {
      title: 'Desktop එක සහ taskbar එක',
      body: [
        '**Desktop** එක යනු ඔබේ windows පිටුපස ඇති තිරයයි. එහි icons යනු files සහ folders, සහ **Recycle Bin** එකයි.',
        '**Taskbar** එක පහළින් දිවෙයි: **Start** (⊞), **Search**, **Task view**, ඉන්පසු ඔබේ apps. Icon එකක් යට ඉරක් යනු app එක විවෘතව ඇති බවයි.',
        'දකුණු කෙළවරේ: Wi-Fi, volume සහ battery (**Quick Settings** සඳහා ඒවා click කරන්න), ඉන්පසු ඔරලෝසුව (**notifications** සඳහා එය click කරන්න).',
      ],
    },
    {
      title: 'Mouse එක භාවිත කිරීම',
      table: {
        head: ['මෙය කරන්න', 'මේ සඳහා'],
        rows: [
          ['Click', 'යමක් select කිරීම, button එකක් එබීම'],
          ['Double-click', 'Desktop එකේ file එකක්, folder එකක් හෝ app එකක් විවෘත කිරීම'],
          ['Right-click', 'Pointer එක යට ඇති දෙයින් කළ හැකි දේවල menu එකක් විවෘත කිරීම'],
          ['Drag', 'වම් button එක ඔබාගෙන, ගෙනගොස්, අත්හරින්න: file එකක් folder එකකට ගෙනයාම, window එකක් ගෙනයාම'],
        ],
      },
    },
    {
      title: 'Lock, restart සහ shut down කිරීම',
      body: [
        'ඔබේ මේසයෙන් ඉවත් වන විට, විනාඩියකට වුවද, **Lock** කරන්න ([[Win + L]]). ඔබේ apps විවෘතවම පවතී.',
        '**Restart** (Start › ⏻ › Restart) බොහෝ ගැටලු විසඳන අතර updates අවසන් කරයි. දවස අවසානයේ **Shut down** කරන්න.',
        'පරිගණකය සම්පූර්ණයෙන්ම ගල් වී ඇති විට පමණක් power button එක ඔබාගෙන සිටින්න: save නොකළ සියල්ල ඔබට අහිමි වේ.',
      ],
      keys: ['Start විවෘත කිරීම හෝ වසා දැමීම', 'පරිගණකය lock කිරීම', 'Desktop එක පෙන්වීම, windows ආපසු ගෙන ඒමට නැවත', 'File Explorer විවෘත කිරීම', 'ඔබ භාවිත කරන window එක වසා දැමීම'],
    },
  ],
  tasks: {
    signin: {
      title: 'ඔබේ PIN එකෙන් sign in වන්න',
      steps: ['Lock screen එක click කරන්න, නැත්නම් ඕනෑම key එකක් ඔබන්න.', 'PIN එක `1234` type කරන්න.'],
      hints: ['වේලාව සහිත පින්තූරයේ ඕනෑම තැනක click කරන්න.', 'PIN එක නිවැරදි වූ වහාම එය ඔබව sign in කරයි.'],
      success: 'Sign in විය. PIN එකක් ක්‍රියා කරන්නේ මේ පරිගණකයේ පමණක් නිසා, ඔබේ password එක type කිරීමට වඩා එය ආරක්ෂිතයි.',
    },
    lock: {
      title: 'පරිගණකය lock කර, නැවත sign in වන්න',
      steps: ['තිරයේ keyboard එකේ ⊞ click කර, ඉන්පසු **L**: එය [[Win + L]] වේ.', 'ඔබේ PIN එකෙන් නැවත sign in වන්න.'],
      hints: ['⊞ key එක ඔබාගෙන සිටින අතරතුර නිල් පාට වේ. ඉන්පසු L click කරන්න.', 'නැත්නම්: Start › Sam Silva › Lock.'],
      success: 'ඔබේ මේසයෙන් ඉවත් වන සෑම විටම lock කරන්න. එයට තත්පරයක් ගත වන අතර ඔබේ වැඩ සහ account එක ආරක්ෂිතව තබයි.',
    },
    parts: {
      title: 'ඉක්මන් පරීක්ෂාව: taskbar එක',
      steps: ['Taskbar එක දෙස බලා, ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Taskbar එකෙන් app එකක් විවෘත කර එහි icon එක බලන්න.'],
      success: 'මැද Start, search සහ ඔබේ apps; දකුණේ Quick Settings සහ ඔරලෝසුව.',
      quiz: [
        {
          q: 'ඔරලෝසුව, Wi-Fi සහ volume සොයා ගන්නේ කොතැනින්ද?',
          options: ['Start menu එකේ', 'Taskbar එකේ දකුණු කෙළවරේ', 'Desktop එකේ'],
          why: 'Taskbar එකේ දකුණු කෙළවර Wi-Fi, volume, battery සහ ඔරලෝසුව පෙන්වයි. Quick Settings සහ notifications සඳහා ඒවා click කරන්න.',
        },
        {
          q: 'Taskbar icon එකක් යට ඇති කුඩා ඉරක තේරුම කුමක්ද?',
          options: ['App එක විවෘතව ඇත', 'App එකට update එකක් අවශ්‍යයි', 'App එක pin කර ඇත'],
          why: 'ඉරක් යනු app එක run වන බවයි. වඩා දිගු, වර්ණවත් ඉරක් ඔබ දැන් භාවිත කරන window එක සලකුණු කරයි.',
        },
      ],
    },
    drag: {
      title: 'File එකක් folder එකකට drag කරන්න',
      steps: ['Desktop එකේ **November output**, **Reports** folder එක මතට drag කර අත්හරින්න.', 'එය එහි ඇත්දැයි බැලීමට **Reports** double-click කරන්න.'],
      hints: ['File එක මත වම් mouse button එක ඔබාගෙන, folder එක මතට ගෙනගොස්, අත්හරින්න.', 'Folder එක File Explorer හි විවෘත වේ.'],
      success: 'Drag කිරීමෙන් file එකක් ගෙනයයි. Folder එකක් විවෘත කිරීමට එය double-click කරන්න.',
    },
    bin: {
      title: 'Recycle Bin එක විවෘත කරන්න',
      steps: ['Desktop එකේ **Recycle Bin** double-click කරන්න.', 'Window එක එහි ඉහළ-දකුණු කෙළවරේ ඇති × මගින් වසන්න.'],
      hints: ['Double-click: mouse එක නොසොල්වා, ඉක්මනින් දෙවරක් click කරන්න.', 'මකා දැමූ files, Recycle Bin එක හිස් කරන තුරු එහි රැඳී සිටී.'],
      success: 'මකා දැමූ files මුලින්ම Recycle Bin එකට යන නිසා ඔබට ඒවා ආපසු ගත හැක.',
    },
    rightclick: {
      title: 'Desktop එක right-click කරන්න',
      steps: ['Desktop එකේ හිස් කොටසක right-click කරන්න.', '**Display settings** තෝරන්න.'],
      hints: ['Right-click: දකුණු mouse button එක එක් වරක් ඔබන්න.', 'Display settings ඇත්තේ menu එකේ පහළට ආසන්නවයි.'],
      success: 'Right-click මගින් pointer එක යට ඇති දෙයින් කළ හැකි දේ පෙන්වයි. හැම තැනම එය උත්සාහ කරන්න.',
    },
    restart: {
      title: 'පරිගණකය restart කරන්න',
      steps: ['**Start** විවෘත කරන්න (taskbar එකේ ⊞).', '⏻ (Power) click කර, ඉන්පසු **Restart**.', 'ඔබේ PIN එකෙන් නැවත sign in වන්න.'],
      hints: ['Power ඇත්තේ Start හි පහළ-දකුණේ ය.', 'Restart එකකින් පසු lock screen එක නැවත එයි.'],
      success: 'Restart කිරීමෙන් බොහෝ ගැටලු විසඳේ: IT අමතන්න පෙර එය උත්සාහ කරන්න.',
    },
    keys: {
      title: 'ඉක්මන් පරීක්ෂාව: keys සහ power',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['ඔබේ මේසයෙන් ඉවත් වීම සහ දවස අවසානය ගැන සිතන්න.'],
      success: 'ඉවත් වන විට Windows + L, දවස අවසානයේ Start › Power › Shut down.',
      quiz: [
        {
          q: 'ඔබ විනාඩි කිහිපයකට ඔබේ මේසයෙන් ඉවත් වෙයි. ඔබ ඔබන්නේ කුමක්ද?',
          options: ['Windows + D', 'Windows + L', 'Alt + F4'],
          why: 'Windows + L වහාම පරිගණකය lock කරයි. ඔබේ apps විවෘතවම පවතින අතර, ඔබේ PIN එකෙන් පමණක් ආපසු ඇතුළු විය හැක.',
        },
        {
          q: 'Start menu එක විවෘත කරන්නේ කුමන key එකෙන්ද?',
          options: ['Windows key එක', 'Esc', 'Ctrl'],
          why: 'Start විවෘත කිරීමට Windows key (⊞) එක ඔබා අත්හරින්න. Search කිරීමට වහාම type කිරීම අරඹන්න.',
        },
        {
          q: 'දවස අවසානයේ පරිගණකය off කළ යුත්තේ කෙසේද?',
          options: ['Power button එක ඔබාගෙන සිටීම', 'Start › Power › Shut down', 'Plug එක ගැලවීම'],
          why: 'Windows හට සියල්ල save කර වසා දැමීමට හැකි වන සේ Start එකෙන් shut down කරන්න. Button එක ඔබාගෙන සිටීම ගල් වූ පරිගණකයක් සඳහා පමණි.',
        },
      ],
    },
  },
  msgs: PC_MSGS,
};

export default d1;
