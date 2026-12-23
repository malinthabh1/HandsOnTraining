import type { ModuleSi } from '../course';
import { PCI_MSGS } from './pci-msgs';

const di6: ModuleSi = {
  title: 'ඔබම කරන්න: එක් පරිගණකයක්, සියලු කුසලතා',
  tagline: 'අවසාන ව්‍යාපෘතිය: desktops සකසන්න, files පිළිවෙළ කරන්න, Edge සංවිධානය කර PC එක පරීක්ෂා කරන්න',
  learn: [
    {
      title: 'ව්‍යාපෘතිය',
      body: [
        'දක්ෂ පරිශීලකයෙකු කරන ආකාරයට පරිගණකයක් සකසන්න: වැඩයට සැකසූ තිරයක්, තත්පර කිහිපයකින් සොයා නම් කළ files, පිළිවෙළට ඇති tabs, සහ සාක්ෂි සහිත ඉක්මන් පරීක්ෂාවක්.',
        'පියවර කියන්නේ කළ යුතු දේ මිස සෑම click එකක්ම නොවේ. කාර්යයන් ඕනෑම පිළිවෙළකට කරන්න. එක් එක් එක, ඔබ තබන ආකාරයට පරිගණකය පරීක්ෂා කරයි.',
      ],
      tip: 'හිර වුණාද? කලින් modules වල පියවර ඇත, සෑම කාර්යයකටම hints ද ඇත.',
    },
    {
      title: 'ඔබේ checklist එක',
      table: {
        head: ['කාර්යය', 'මතක තබා ගන්න', 'Module'],
        rows: [
          ['Desktops දෙකක් සහ Snap layout එකක්', 'Windows + Ctrl + D · Windows + Z', '1'],
          ['Pin කළ clipboard items තුනක්', 'Windows + V, ඉන්පසු 📌', '1'],
          ['ගිය මාසයේ PDFs එක් search එකකින්', 'ext: සහ datemodified:', '2'],
          ['Photos rename කර, archive එක online', 'Ctrl + A, F2 · Free up space', '2'],
          ['Tab group එකක් සහ split screen', 'Tab එකක් right-click · ◫', '3'],
          ['Screenshots තුනක්', 'Windows + Shift + S', '4'],
        ],
      },
    },
  ],
  tasks: {
    desks: {
      title: 'ඔබේ වැඩබිම සකසන්න',
      steps: ['Snap layout එකකින් **windows තුනක්** සකසන්න.', 'අවධානය අවශ්‍ය වැඩ සඳහා **දෙවන desktop එකක්** හදන්න.'],
      hints: ['Window එකක් මත Windows + Z, ඉන්පසු Snap Assist මගින් zones පුරවන්න.', 'Windows + Ctrl + D අලුත් desktop එකක් හදයි.'],
      success: 'එක් desktop එකක දිනපතා වැඩ, අනෙකේ සිතීමට ඉඩ.',
    },
    clip: {
      title: 'ඔබ නිතර paste කරන දේ තුනක් pin කරන්න',
      steps: ['Clipboard history විවෘත කර items **තුනක්** pin කරන්න.'],
      hints: ['තිරයේ keyboard එකේ Windows + V.', 'Pin කළ item එකකට නිල් මායිමක් ඇත.'],
      success: 'සෑම restart එකකින් පසුවම ඒවා එතැනම තිබේවි.',
    },
    pdfs: {
      title: 'ගිය මාසයේ වෙනස් වූ සෑම PDF එකක්ම සොයන්න',
      steps: ['**ගිය මාසයේ** වෙනස් වූ PDFs සඳහා **Documents** එක් වරක් search කරන්න.', 'ප්‍රතිඵල තිරයේ තබන්න.'],
      hints: ['එක් search එකක filters දෙකක්: ext: සහ datemodified:', 'ext:.pdf datemodified:last month'],
      success: 'Folders තුනක් වෙනුවට එක් search එකක්.',
    },
    files: {
      title: 'Photos සහ පරණ archive එක පිළිවෙළ කරන්න',
      steps: ['**Pictures › Gemba walk** හි photos සියල්ල එක වරෙන් `Gemba photo` ලෙස rename කරන්න.', '**Documents › 2024 archive** මේ PC එකේ ගන්නා ඉඩ නිදහස් කරන්න.'],
      hints: ['Ctrl + A, F2, නම type කරන්න, Enter.', 'Folder එක right-click කරන්න: Free up space.'],
      success: 'පැහැදිලි නම්, gigabytes හයක් ආපසු.',
    },
    edge: {
      title: 'මාසය අවසානයට Edge සංවිධානය කරන්න',
      steps: ['අවම වශයෙන් **tabs දෙකක්** group එකකට දමා එයට නමක් දෙන්න.', 'එක් tab එකක **pages දෙකක් එක ළඟ එක** පෙන්වන්න.'],
      hints: ['Tab එකක් right-click කරන්න › Add tab to new group.', 'Split screen යනු ◫ button එකයි.'],
      success: 'මාසය අවසානයට අවශ්‍ය සියල්ල එක් නමක් යටතේ, වරකට pages දෙක බැගින්.',
    },
    health: {
      title: 'PC එක පරීක්ෂා කර සාක්ෂි තබා ගන්න',
      steps: ['**Task Manager** විවෘත කර එහි screenshot එකක් ගන්න.', '**Settings › System › Storage** සහ **Settings › Windows Update** සඳහාත් එසේම කරන්න.'],
      hints: ['Windows + Shift + S, Window තෝරා, ඉන්පසු window එක click කරන්න.', 'ඔබ ගත් screenshots, clipboard history පෙන්වයි.'],
      success: 'පරීක්ෂා තුනක්, screenshots තුනක්: IT ඉල්ලන්නේ හරියටම එයයි.',
    },
  },
  msgs: PCI_MSGS,
};

export default di6;
