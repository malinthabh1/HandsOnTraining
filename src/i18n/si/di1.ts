import type { ModuleSi } from '../course';
import { PCI_MSGS } from './pci-msgs';

const di1: ModuleSi = {
  title: 'වේගයෙන් වැඩ කිරීම',
  tagline: 'බලවත් shortcuts, Snap layouts, virtual desktops, clipboard history, search සහ focus',
  learn: [
    {
      title: 'බලවත් shortcuts',
      body: [
        'Mouse එක වෙනුවට shortcut එකක් භාවිත කරන සෑම විටම තත්පර කිහිපයක් ඉතිරි වේ, දවසට බොහෝ වාරයක්. සියල්ල අවශ්‍ය නැත: තුනක් තෝරා සතියක් භාවිත කරන්න.',
        '[[Win + 1]] සිට [[Win + 9]] දක්වා taskbar එකේ පළමු සිට නවවන app එක දක්වා විවෘත කරයි. ඔබේ ප්‍රධාන apps ස්ථාවර පිළිවෙළකට pin කළොත් mouse එක නැතිව ඒවා විවෘත කළ හැක.',
      ],
      keys: [
        'Taskbar එකේ 1 වන සිට 9 වන app එක විවෘත කිරීම',
        'Run: app එකක්, folder එකක් හෝ path එකක් නමින් විවෘත කිරීම',
        'Power menu: Task Manager, Settings, Installed apps',
        'Task Manager',
        'Projector එක හෝ දෙවන තිරය',
        'Window එක ඔබේ අනෙක් තිරයට ගෙන යාම',
        'Emoji, සහ ° ± × වැනි සංකේත',
      ],
      tip: 'මෙහිදී තිරයේ keyboard එක භාවිත කරන්න: ඔබේ සැබෑ Windows key එක ඔබේම පරිගණකයේ ක්‍රියා කරයි.',
    },
    {
      title: 'Snap layouts සහ groups',
      body: [
        'Window එකක maximise button එක මතට mouse එක ගෙන යන්න, නැත්නම් [[Win + Z]] ඔබන්න, ඉන්පසු zone එකක් තෝරන්න. එවිට **Snap Assist** ඉතිරි zones සඳහා ඔබේ විවෘත windows පෙන්වයි.',
        'Windows මේ සැකැස්ම **group** එකක් ලෙස මතක තබා ගනී. සම්පූර්ණ කට්ටලයම ආපසු ගෙන ඒමට taskbar එකේ එහි app එකක් මතට mouse එක ගෙනගොස් **Group** click කරන්න.',
        'Layouts බැලීමට window එකක් තිරයේ ඉහළට drag කරන්නත් පුළුවන්, නැත්නම් කාලක් සඳහා [[Win + Left]] ඔබා ඉන්පසු [[Win + Up]] ඔබන්න.',
      ],
      tip: 'මාසය අවසානයට හොඳ කට්ටලයක්: වමේ Excel, දකුණේ එක මත එක Outlook සහ Teams.',
    },
    {
      title: 'Virtual desktops',
      body: [
        'Desktops යනු ඔබ අතර මාරු වන වෙන් වෙන් තිර වැනිය: එකක දිනපතා messages, තවත් එකක අවධානය අවශ්‍ය වැඩ. Task view හි desktop එකක් rename හෝ close කිරීමට එය right-click කරන්න, window එකක් ගෙන යාමට window එක right-click කරන්න.',
      ],
      keys: ['Task view: ඔබේ සියලු desktops', 'අලුත් desktop එකක්', 'Desktop මාරු කිරීම', 'මේ desktop එක වැසීම: එහි apps ළඟ එකට යයි'],
    },
    {
      title: 'Clipboard history සහ search',
      body: [
        '[[Win + V]] ඔබ මෑතකදී copy කළ text සහ පින්තූර පෙන්වයි. Paste කිරීමට එකක් click කරන්න, නැත්නම් නිතර භාවිත කරන ඒවා **pin** (📌) කරන්න. **Paste as plain text** පරණ formatting එක අත්හරියි.',
        'Start menu එකේ search එක apps විවෘත කිරීමට වඩා දේ කරයි: setting එකක නම (`printer`, `display`), file එකක නම, නැත්නම් `23*12` වැනි ගණනක් type කරන්න. එය සොයා ගත් file එකක් තිබෙන තැන විවෘත කිරීමට එය right-click කරන්න.',
      ],
      tip: 'ඔබේම පරිගණකයේ පළමු වරට, clipboard history on කරන්නැයි Windows + V අසනු ඇත.',
    },
    {
      title: 'Focus සහ notifications',
      body: ['බාධා කිරීම් වලට සෙමින් type කිරීමට වඩා කාලය වැය වේ. වැඩ කරන අතරතුර ඒවා නිහඬ කරන්න.'],
      table: {
        head: ['මෙවලම', 'එය කරන දේ'],
        rows: [
          ['Focus session', 'Notifications නවතා තබන timer එකක්: Settings › System › Focus'],
          ['Do not disturb', 'ඔබ off කරන තුරු, නැත්නම් නියමිත වේලාවල notifications නිහඬ කරයි'],
          ['App එකින් එක පාලනය', 'Settings › System › Notifications: අවධානය බිඳින apps පමණක් off කරන්න'],
          ['Present කරන විට', 'ඔබේ තිරය duplicate කළ විට Do not disturb තනිවම on වේ'],
          ['Teams', 'Focus කාලයේදී ඔබේ status එකත් Do not disturb ලෙස සකසන්න'],
        ],
      },
    },
  ],
  tasks: {
    keys: {
      title: 'Mouse එක නැතිව apps විවෘත කරන්න',
      steps: ['Taskbar එකේ තෙවන app එක වන Outlook වෙත යාමට [[Win + 3]] ඔබන්න.', '[[Win + R]] ඔබා, `notepad` type කර [[Enter]] ඔබන්න.'],
      hints: ['තිරයේ keyboard එකේ: ⊞ click කර, ඉන්පසු 3.', 'Run box එකේ ඔබේ සැබෑ keyboard එකෙන් type කළ හැක.'],
      success: 'Pin කළ apps වලට අංක keys, අනෙක් සියල්ලට Run.',
    },
    snap: {
      title: 'Snap layout එකකින් windows තුනක් සකසන්න',
      steps: [
        '**Excel** window එක click කර [[Win + Z]] ඔබන්න, නැත්නම් එහි ☐ button එක මතට mouse එක ගෙන යන්න.',
        'Zones තුනේ layout එකේ **වම් පැත්තේ** ලොකු zone එක click කරන්න.',
        'Snap Assist අනෙක් windows පෙන්වයි: ඉහළ-දකුණට **Outlook**, ඉන්පසු පහළ-දකුණට **Teams** තෝරන්න.',
      ],
      hints: ['Excel අනෙක් windows පිටුපස ඇත්නම්, taskbar එකේ එහි icon එක click කරන්න.', 'වැරදි window එකක් තෝරා ගත්තාද? එය මත Windows + Z ඔබා නිවැරදි zone එක තෝරන්න.'],
      success: 'Windows තුනක්, ඒ ඒ තැන්වල, දාර drag නොකරම.',
    },
    group: {
      title: 'සම්පූර්ණ group එකම ආපසු ගෙනෙන්න',
      steps: ['සෑම window එකක්ම සැඟවීමට [[Win + D]] ඔබන්න.', 'Taskbar එකේ **Excel** මතට mouse එක ගෙනගොස් **Group** click කරන්න.'],
      hints: ['මුලින්ම Snap කාර්යය කරන්න: zones පිරවූ විට Windows group එක සාදයි.', 'Group button එක පෙනෙන්නේ taskbar icon එකට මඳක් ඉහළිනි.'],
      success: 'එක් click එකකින් ඔබේ සම්පූර්ණ වැඩබිම ආපසු.',
    },
    desktops: {
      title: 'Reports සඳහා දෙවන desktop එකක් හදන්න',
      steps: [
        'අලුත් desktop එකක් හැදීමට [[Win + Ctrl + D]] ඔබන්න.',
        'එහි **Word** විවෘත කරන්න.',
        'Task view ([[Win + Tab]]) විවෘත කර, **Desktop 2** right-click කර, **Rename** තෝරා `Reports` type කරන්න.',
        '**Desktop 1** වෙත ආපසු යන්න: එය click කරන්න, නැත්නම් [[Win + Ctrl + Left]] ඔබන්න.',
      ],
      hints: ['Word ඇත්තේ Start හි: word type කර Enter ඔබන්න.', 'Word වැරදි desktop එකේද? Task view හි එහි window එක right-click කර Move to Reports තෝරන්න.'],
      success: 'එක් desktop එකක දිනපතා වැඩ, අනෙකේ reports, කිසිවක් බාධාවක් නැත.',
    },
    clip: {
      title: 'ලිපිනයක් pin කර එය paste කරන්න',
      steps: [
        'Documents තුළ **Shift notes** විවෘත කර එහි text එකේ අවසානයේ click කරන්න.',
        '[[Win + V]] ඔබා **Factory Stores** ලිපිනය pin (📌) කරන්න.',
        '**Paste as plain text** (**A** button එක) මගින් එය note එකට paste කරන්න.',
      ],
      hints: ['Windows + V ඔබන්න පෙර note එක තුළ click කරන්න, එවිට paste කළ යුතු තැන Windows දනී.', 'Clipboard history හි එක් එක් item එකේ දකුණු පැත්තේ buttons ඇත.'],
      success: 'Pin කළ items restart එකකින් පසුවත් රැඳේ, එබැවින් ඔබේ ලිපිනය සැමවිටම clicks දෙකක් දුරිනි.',
    },
    search: {
      title: 'වැඩේ search එකට භාර දෙන්න',
      steps: ['Start විවෘත කර `23*12` type කරන්න. ඔබ type කරන අතරතුරම පිළිතුර පෙනේ.', 'එය මකා, `printer` type කර **Printers & scanners** විවෘත කරන්න.'],
      hints: ['Start විවෘත කිරීමට තිරයේ keyboard එකේ ⊞ දෙවරක් ඔබන්න.', 'හොඳම ගැළපීම විවෘත කිරීමට Enter ඔබන්න.'],
      success: 'ගණන් සහ settings, කෙළින්ම Start menu එකෙන්.',
    },
    focus: {
      title: 'Focus session එකක් අරඹන්න',
      steps: ['**Settings › System › Notifications** හි **Weather** off කරන්න.', '**Settings › System › Focus** හි session එක මිනිත්තු **25**ට සකසා **Start focus session** click කරන්න.'],
      hints: ['Windows + I මගින් Settings විවෘත කරන්න.', '− button එක මිනිත්තු පහක් අඩු කරයි.'],
      success: 'නිහඬ මිනිත්තු 25ක්. Do not disturb on බව taskbar එකේ සීනුව පෙන්වයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: වේගයෙන් වැඩ කිරීම',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['පිළිතුරු දෙකක් ඔබ දැන් කළ කාර්යයන් වල ඇත.'],
      success: 'ඔබ දැන් ක්‍රම දනී. තුනක් තෝරා මේ සතිය පුරා භාවිත කරන්න.',
      quiz: [
        {
          q: 'තවමත් Word විවෘතව ඇති virtual desktop එකක් ඔබ වසයි. Word ට කුමක් වේද?',
          options: ['එය වැසී save නොකළ වැඩ නැති වේ', 'එය අසල්වැසි desktop එකට යයි', 'එය සෑම desktop එකකම minimise වේ'],
          why: 'Desktop එකක් වැසීමෙන් කිසිදා එහි apps නොවැසේ. ඒවා ළඟ ඇති desktop එකට යයි.',
        },
        {
          q: 'ඔබ PC එක restart කරයි. Clipboard history හි ඉතිරි වන්නේ කුමක්ද?',
          options: ['සියල්ල', 'කිසිවක් නැත', 'ඔබ pin කළ items පමණි'],
          why: 'Restart එකකින් pin කළ items හැර clipboard history මැකේ. ඔබ නිතර paste කරන දේ pin කරන්න.',
        },
        {
          q: 'Outlook ඔබේ taskbar එකේ තෙවන app එකයි. එය විවෘත කිරීමට ඉක්මන්ම ක්‍රමය කුමක්ද?',
          options: ['Windows + 3', 'Alt + 3', 'Ctrl + Shift + 3'],
          why: 'Windows + අංකයක් taskbar එකේ එම ස්ථානයේ ඇති app එක විවෘත කරයි, එබැවින් ඔබේ ප්‍රධාන apps ස්ථාවර පිළිවෙළකට තබන්න.',
        },
      ],
    },
  },
  msgs: PCI_MSGS,
};

export default di1;
