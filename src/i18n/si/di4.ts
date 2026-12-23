import type { ModuleSi } from '../course';
import { PCI_MSGS } from './pci-msgs';

const di4: ModuleSi = {
  title: 'ඔබේ PC එක නිරෝගීව තබා ගැනීම',
  tagline: 'Task Manager, storage, මුල් විසඳුම්, updates, displays සහ accessibility',
  learn: [
    {
      title: 'Task Manager',
      body: [
        'එය [[Ctrl + Shift + Esc]] මගින් විවෘත කරන්න, නැත්නම් **Start** right-click කරන්න. Sort කිරීමට **CPU** හෝ **Memory** click කරන්න: PC එක මන්දගාමී කරන දේ ඉහළටම එයි.',
        '**End task** හිරවූ app එකක් වසයි. එහි save නොකළ දේ නැති වේ, එබැවින් මුලින්ම මිනිත්තුවක් රැඳෙන්න. ඔබ නොහඳුනන processes අවසන් නොකරන්න: IT ගෙන් අසන්න.',
        '**Startup apps** ඔබ sign in වන විට ඇරඹෙන දේ ලැයිස්තුගත කරයි. අනවශ්‍ය දේ disable කළ විට sign in වීම වේගවත් වේ.',
      ],
    },
    {
      title: 'Storage සහ cleanup',
      body: [
        'පිරීමට ආසන්න drive එකක් PC එක මන්දගාමී කරන අතර updates නවත්වයි. 10% ත් 15% ත් අතර ඉඩක් නිදහස්ව තබන්න. **Settings › System › Storage** ඉඩ ගන්නා දේ පෙන්වයි.',
        '**Cleanup recommendations** temporary files සොයා දෙයි. **Storage Sense** ඒවා ඔබ වෙනුවෙන් තනිවම ඉවත් කරයි.',
        'වැඩිම ඉඩක් ලැබෙන්නේ සාමාන්‍යයෙන් පරණ OneDrive folders (**Free up space**) සහ Downloads හි පරණ installers (size අනුව sort කරන්න) වලිනි.',
      ],
    },
    {
      title: 'මුල්ම පරීක්ෂා පහ',
      table: {
        head: ['ගැටලුව', 'මුලින් උත්සාහ කරන්න', 'ඉන්පසු'],
        rows: [
          ['මන්දගාමී හෝ හිරවී ඇත', 'Apps සහ tabs වසා, ඉන්පසු restart කරන්න', 'Task Manager: CPU හෝ memory භාවිත කරන්නේ කුමක්ද?'],
          ['Internet නැත', 'Wi-Fi off කර on කරන්න; වෙනත් site එකක් බලන්න', 'Settings › Network & internet › Advanced › Network reset'],
          ['Teams හි ශබ්දය නැත', 'Teams හි output device එක', 'Settings › System › Sound'],
          ['Printer එක වැඩ නැත', 'කඩදාසි, විදුලිය, නිවැරදි printer එක', 'Printer එක ඉවත් කර නැවත එක් කරන්න'],
          ['App එකක් නිතර crash වේ', 'Restart කරන්න; updates install කරන්න', 'Settings › Apps › Installed apps › ⋯ › Advanced options: Repair'],
        ],
      },
      tip: 'තවමත් විසඳුණේ නැද්ද? Get Help app එක විවෘත කරන්න, ඉන්පසු screenshot එකක් සහ ඔබ උත්සාහ කළ දේ සමඟ IT ට කියන්න.',
    },
    {
      title: 'Updates සහ restarts',
      body: [
        'Updates ආරක්ෂක සිදුරු වසයි, එබැවින් ඒවා සති ගණන් කල් දමන්න එපා. **Active hours** සකසන්න, එවිට ඔබ වැඩ කරන අතරතුර Windows restart නොවේ. නැත්නම් restart එක දිවා ආහාර වේලාවට schedule කරන්න.',
        'යමක් වැරදී ඇත්නම් Shut down නොව **Restart** තෝරන්න: එය Windows අලුතින්ම load කරයි. අවම වශයෙන් සතියකට වරක් එය කරන්න.',
      ],
    },
    {
      title: 'තිර සහ accessibility',
      keys: ['Duplicate, නැත්නම් දෙවන තිරයකට Extend කිරීම', 'Magnifier: විශාල කර බැලීම', 'Magnifier වැසීම', 'PC එකේ ඕනෑම ශබ්දයකට Live captions', 'ඕනෑම text box එකක voice typing'],
      body: ['**Scale** (System › Display) සියල්ල විශාල කරයි. **Text size** (Accessibility) text පමණක් විශාල කරයි. **Night light** සවසට වර්ණ උණුසුම් කරයි, Personalisation › Colours හි dark mode ඇත.'],
    },
  ],
  tasks: {
    taskmgr: {
      title: 'හිරවූ app එකක් අවසන් කරන්න',
      steps: [
        'Excel ප්‍රතිචාර දක්වන්නේ නැත. Task Manager විවෘත කරන්න: තිරයේ keyboard එකේ [[Ctrl + Shift + Esc]], නැත්නම් **Start** right-click කරන්න.',
        'ඒ අනුව sort කිරීමට **CPU** click කරන්න.',
        '**Excel – Downtime Log** select කර **End task** click කරන්න.',
      ],
      hints: ['ඔබේ සැබෑ keyboard එකේ Ctrl + Shift + Esc විවෘත කරන්නේ ඔබේම Task Manager එකයි.', 'Status තීරුවේ Not responding ලෙස පෙන්වයි.'],
      success: 'Excel, processor එකෙන් තුනෙන් එකකටත් වඩා භාවිත කරමින් සිටියා. දැන් එය නිදහස්.',
    },
    startup: {
      title: 'Sign in වීම වේගවත් කරන්න',
      steps: ['Task Manager හි **Startup apps** විවෘත කරන්න.', '**Music Player** සහ **Game Launcher** disable කරන්න.'],
      hints: ['App එකක් select කර, ඉහළ-දකුණේ Disable click කරන්න.', 'නැත්නම් Settings › Apps › Startup භාවිත කරන්න.'],
      success: 'සෑම උදෑසනකම බලා සිටිය යුතු apps දෙකක් අඩුයි. ඔබට අවශ්‍ය විට ඒවා තවමත් විවෘත වේ.',
    },
    storage: {
      title: 'Temporary files ඉවත් කරන්න',
      steps: ['**Settings › System › Storage** විවෘත කරන්න.', '**Storage Sense** on කරන්න.', '**Cleanup recommendations** විවෘත කර, **Temporary files** tick කර **Clean up** click කරන්න.'],
      hints: ['කෙළින්ම එතැනට යාමට Start හි storage type කරන්න.', 'තීරුව බලන්න: මේ drive එක පිරීමට ආසන්නයි.'],
      success: 'Gigabytes හයකට වඩා ආපසු ලැබුණා, Storage Sense එය එලෙසම තබා ගනී.',
    },
    downloads: {
      title: 'Downloads වලින් පරණ installers ඉවත් කරන්න',
      steps: ['File Explorer හි **Downloads** විවෘත කර **Size** අනුව sort කරන්න.', '**Old printer setup** සහ **Video player setup** මකන්න. අනෙක් files තබන්න.'],
      hints: ['Size heading එක click කරන්න, නැත්නම් Sort ▾ › Size භාවිත කරන්න.', 'App එක install කළ පසු installer එකේ කාර්යය අවසන්.'],
      success: 'Downloads හි විශාලම files බොහෝ විට installers ය, ඒවා නැති වුණාට කිසිවෙකුට පාඩුවක් නැත.',
    },
    fix: {
      title: 'Crash වන app එකක් සහ හිතුවක්කාර printer එකක් හදන්න',
      steps: [
        'Outlook නිතර crash වේ. **Settings › Apps › Installed apps** හි **Outlook** අසල **⋯** click කර, **Advanced options**, ඉන්පසු **Repair** click කරන්න.',
        'Printer එක පිළිතුරු දෙන්නේ නැත. **Settings › Bluetooth & devices › Printers & scanners** හි **Floor 2 printer** ඉවත් කර, ඉන්පසු නැවත එක් කරන්න.',
      ],
      hints: ['Repair, app එකේ data තබා ගනී. Reset ඒවා මකයි.', 'එය ඉවත් කළ පසු Add click කර, ඉන්පසු Add device.', 'සමහර PCs වල Outlook මේ ලැයිස්තුවේ Microsoft 365 හි කොටසකි. එවිට Modify, ඉන්පසු Quick Repair තෝරන්න.'],
      success: 'IT එනතුරු නොසිටම ගැටලු දෙකක් විසඳුවා.',
    },
    updates: {
      title: 'ඔබට ගැළපෙන වේලාවක update කරන්න',
      steps: ['**Settings › Windows Update** විවෘත කරන්න.', '**Active hours** යටතේ **Set manually** click කර **08:00** සිට **18:00** තෝරන්න.', 'Restart එක **12:30**ට schedule කරන්න.'],
      hints: ['Lists දෙක ඔබේ වැඩ දවසේ ආරම්භය සහ අවසානයයි.', 'Schedule the restart අසල 12:30 තෝරා, ඉන්පසු Schedule click කරන්න.'],
      success: 'Update එක දිවා ආහාර වේලාවේ install වේ, කිසිදා ඔබේ වැඩ මැද නොවේ.',
    },
    display: {
      title: 'දෙවන තිරයක් සහ විශාල text භාවිත කරන්න',
      steps: ['[[Win + P]] ඔබා **Extend** තෝරන්න.', '**Settings › Accessibility** හි **Text size** එක **120%** ලෙස සකසන්න.'],
      hints: ['Duplicate එකම පින්තූරය දෙවරක් පෙන්වයි. Extend ඔබට වැඩි ඉඩක් දෙයි.', 'Text size ඇත්තේ Accessibility page එකේ ඉහළින්මයි.'],
      success: 'වැඩ කිරීමට වැඩි ඉඩක්, ළං නොවී කියවිය හැකි text.',
    },
    access: {
      title: 'Magnifier සහ Live captions උත්සාහ කරන්න',
      steps: ['විශාල කිරීමට [[Win + Plus]] ඔබන්න. වටපිට බැලීමට mouse එක ගෙන යන්න.', 'Magnifier වැසීමට [[Win + Esc]] ඔබන්න.', '[[Win + Ctrl + L]] මගින් Live captions on කරන්න.'],
      hints: ['තුනටම තිරයේ keyboard එක භාවිත කරන්න.', 'Captions ඉහළ කළු තීරුවක පෙනේ.'],
      success: 'කුඩා අකුරු, ඝෝෂාකාරී කාමර සහ දෙවන භාෂාවකින් වන meetings සඳහා ප්‍රයෝජනවත්.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: නිරෝගී PC එකක්',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['මුල්ම පරීක්ෂා පහ සටහන් වල ඇත.'],
      success: 'දැන් ඔබට බොහෝ ගැටලු විසඳිය හැක, ඉතිරිය ගැන ඔබ උත්සාහ කළ දේ හරියටම IT ට කිව හැක.',
      quiz: [
        {
          q: 'ඔබේ PC එක අමුතු ලෙස හැසිරේ. Shut down නොව Restart තෝරන්නේ ඇයි?',
          options: ['Restart වේගවත් නිසා', 'Restart, Windows අලුතින්ම load කරයි, Shut down එහි කොටසක් තබා ගත හැක', 'Shut down ඔබේ files මකන නිසා'],
          why: 'Fast Startup සමඟ, shut down කිරීම ඉක්මනින් ඇරඹීමට Windows හි කොටසක් තබා ගනී, ගැටලුත් ඇතුළුව. Restart එකක් වැඩි දේ ඉවත් කරයි.',
        },
        {
          q: 'Task Manager හි “Desktop Window Manager” memory ටිකක් භාවිත කරනවා ඔබ දකී. ඔබ කරන්නේ කුමක්ද?',
          options: ['Memory ඉතිරි කිරීමට එය අවසන් කිරීම', 'එය එලෙසම තැබීම: නොහඳුනන දේ අවසන් නොකරන්න', 'එය uninstall කිරීම'],
          why: 'එය Windows හි කොටසකි. හිරවූ app එක පමණක් අවසන් කරන්න, ඔබ නොදන්නා නම් ගැන IT ගෙන් අසන්න.',
        },
        {
          q: 'Teams call එකකදී ඔබට කිසිවෙකු ඇසෙන්නේ නැත. මුලින්ම පරීක්ෂා කරන්නේ කුමක්ද?',
          options: ['Teams හි output device එක', 'Windows Update', 'Recycle Bin එක'],
          why: 'බොහෝ විට Teams ශබ්දය යවන්නේ වෙනත් device එකකටය, උදා. ඔබේ බෑගයේ ඇති headset එකකට. ඉන්පසු Settings › System › Sound බලන්න.',
        },
      ],
    },
  },
  msgs: PCI_MSGS,
};

export default di4;
