import type { ModuleSi } from '../course';
import { PC_MSGS } from './pc-msgs';

const d6: ModuleSi = {
  title: 'කර බලන්න: ඔබේ මේසයේ උදෑසනක්',
  tagline: 'අවසාන ව්‍යාපෘතිය: sign in වී, manual එකක් ආරක්ෂිතව සොයා, එය ගොනු කර screenshot එකක් බෙදා ගන්න',
  learn: [
    {
      title: 'ව්‍යාපෘතිය',
      body: [
        'සැබෑ උදෑසනක මෙන්, සියල්ල එක් කෙටි වැඩකට එකතු කරන්න: sign in වී, ඔබේ තිරය සකසා, විශ්වාසදායක site එකකින් අලුත් මැහුම් මැෂිමක manual එක සොයා, පැහැදිලි නමක් සමඟ එය ගොනු කර, ඔබේ කණ්ඩායමට පෙන්වන්න.',
        'සෑම task එකක්ම ඔබ පරිගණකය තබන ආකාරය පරීක්ෂා කරන නිසා, ඕනෑම පිළිවෙළකට ඒවා කර, යන අතරතුර වැරදි නිවැරදි කළ හැක.',
      ],
      tip: 'හිර වුණාද? කලින් පාඩම්වල පියවර ඇත. Reset මගින් ව්‍යාපෘතිය නැවත අරඹයි.',
    },
    {
      title: 'ඔබේ checklist එක',
      table: {
        head: ['Task', 'මතක තබා ගන්න'],
        rows: [
          ['Sign in වී, lock කර, sign in වන්න', 'PIN 1234 · තිරයේ keyboard එකේ Windows + L'],
          ['Edge සහ File Explorer එක ළඟ එක', 'Windows + Left / Right, නැත්නම් Snap layouts'],
          ['Documents තුළ Training folder එකක්', 'Ctrl + Shift + N'],
          ['නිෂ්පාදකයාගේ site එකෙන් SM-900 manual එක', 'Ad එක මඟහරින්න; address එක කියවන්න'],
          ['එය Training වෙත ගෙනගොස් පැහැදිලි නමක් දෙන්න', 'Ctrl + X, Ctrl + V, ඉන්පසු F2'],
          ['Teams හි screenshot එකක්', 'Windows + Shift + S, ඉන්පසු Ctrl + V'],
        ],
      },
    },
  ],
  tasks: {
    signin: {
      title: 'Sign in වී, lock කර, නැවත sign in වන්න',
      steps: ['ඔබේ PIN එකෙන් (`1234`) sign in වන්න.', 'පරිගණකය lock කර ([[Win + L]]) නැවත sign in වන්න.'],
      hints: ['තිරයේ keyboard එකේ: ⊞, ඉන්පසු L.', 'PIN එක type කිරීමට lock screen එක click කරන්න.'],
      success: 'Lock කිරීම පළමු දින සිටම තිබිය යුතු පුරුද්දකි.',
    },
    snap: {
      title: 'Edge සහ File Explorer එක ළඟ එක',
      steps: ['**Microsoft Edge** සහ **File Explorer** විවෘත කරන්න.', 'එකක් වම් භාගයට ද අනෙක දකුණට ද snap කරන්න.'],
      hints: ['Window එකක් click කර, ඉන්පසු Windows + Left හෝ Right.', 'නැත්නම් ☐ මතට mouse එක ගෙනගොස් භාගයක් තෝරන්න.'],
      success: 'එක් පැත්තක browser එක, අනෙක් පැත්තේ files: වැඩට සූදානම්.',
    },
    folder: {
      title: 'Documents තුළ Training folder එකක් හදන්න',
      steps: ['File Explorer හි **Documents** වෙත යන්න.', '`Training` නමින් අලුත් folder එකක් හදන්න.'],
      hints: ['Ctrl + Shift + N, නම type කර, Enter.'],
      success: 'අලුත් මැෂින් ගැන සියල්ල සඳහා නිවහනක්.',
    },
    download: {
      title: 'විශ්වාසදායක site එකකින් SM-900 manual එක download කරන්න',
      steps: ['Edge හි `SM-900 manual` search කරන්න.', 'නිෂ්පාදකයාගේ site එක, **StitchMaster support** (Ad එක නොවේ) විවෘත කර, **SM-900 user manual.pdf** download කරන්න.'],
      hints: ['සෑම result එකකටම යටින් ඇති address එක කියවන්න.', 'Ad එක ඔබට program එකක් install කරන්න කියයි: කිසිදා එසේ නොකරන්න.'],
      success: 'නිෂ්පාදකයාගේම site එකෙන්, අමතර programs නැතිව.',
    },
    file: {
      title: 'Manual එක Training වෙත ගෙනගොස් පැහැදිලිව නම් කරන්න',
      steps: ['File Explorer හි **Downloads** වෙත යන්න.', 'Manual එක **Documents › Training** වෙත ගෙනයන්න.', 'නමෙන් එය කුමක්දැයි කියන සේ එය නැවත නම් කරන්න, උදා. `SM-900 sewing machine manual`. .pdf තබා ගන්න.'],
      hints: ['Downloads තුළ Ctrl + X, Training තුළ Ctrl + V. නැත්නම් එය drag කරන්න.', 'F2 මගින් නම වෙනස් කරන අතර extension එක තබා ගනී.'],
      success: 'ඔබේ කණ්ඩායම සොයන තැන, එය කුමක්දැයි කියන නමක් සමඟ ගොනු කළා.',
    },
    share: {
      title: 'Teams හි ඔබේ කණ්ඩායමට පෙන්වන්න',
      steps: ['Manual එක සහිත Training folder එකේ screenshot එකක් ගන්න: [[Win + Shift + S]].', '**Teams** හි **Line supervisors** විවෘත කර, [[Ctrl + V]] ඔබා එය **Send** කරන්න.'],
      hints: ['Snipping Tool bar එකේ Window තෝරා, ඉන්පසු File Explorer click කරන්න.', '“The SM-900 manual is in Documents › Training.” වැනි පේළියක් එක් කරන්න.'],
      success: 'අවසන්! ඔබ ආරක්ෂිතව sign in වී, විශ්වාසදායක site එකකින් manual එකක් සොයා ගොනු කර, එය ඔබේ කණ්ඩායම සමඟ බෙදා ගත්තා.',
    },
  },
  msgs: PC_MSGS,
};

export default d6;
