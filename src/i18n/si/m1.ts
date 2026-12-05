import type { ModuleSi } from '../course';

const m1: ModuleSi = {
  title: 'ආරම්භ කිරීම',
  tagline: 'Excel window එක, workbooks සහ sheets, save කිරීම සහ ඉක්මනින් ගමන් කිරීම',
  learn: [
    {
      title: 'Excel window එක',
      body: [
        '**Ribbon** එක commands, tabs ලෙස කාණ්ඩ කරයි. දිනපතා අවශ්‍ය බොහෝ දේ **Home** tab එකේ ඇත.',
        '**Name Box** එකේ පෙන්වන්නේ select කළ cell එකේ address එකයි. එහි address එකක් type කර Enter එබූ විට එම cell එකට යයි.',
        '**Formula bar** එකේ පෙන්වන්නේ cell එකක ඇත්තටම තිබෙන දෙයයි: value එක, නැත්නම් ඊට පිටුපසින් ඇති formula එක.',
        'පහළින් ඇති **status bar** එක, ඔබ select කරන ඕනෑම දෙයක Sum, Average සහ Count පෙන්වයි. Formula එකක් අවශ්‍ය නැහැ.',
      ],
    },
    {
      title: 'Workbooks, sheets, cells සහ ranges',
      table: {
        head: ['පදය', 'අර්ථය', 'උදාහරණය'],
        rows: [
          ['Workbook', 'මුළු Excel ගොනුවම'],
          ['Worksheet', 'Workbook එක තුළ ඇති එක් tab එකක්'],
          ['Cell', 'එක් කොටුවක්: column අකුර + row අංකය'],
          ['Range', 'Cells කාණ්ඩයක්, පළමු:අවසාන', 'D2:E5 (cells 8)'],
        ],
      },
    },
    {
      title: 'ඔබේ වැඩ සාදා, save කර, නම් කරන්න',
      body: [
        'AutoSave සහ version history මගින් ආරක්ෂාව ලැබෙන පරිදි **OneDrive හෝ SharePoint** වෙත save කරන්න.',
        'ගොනු නම් කරන්න කුමක්ද සහ කවදාද යන්න අනුව, උදාහරණයක් ලෙස `Line Output – Nov 2026`, `Book1` නොවේ.',
        'ප්‍රධාන පිටපත **.xlsx** ලෙස තබා ගන්න. **.csv** හි රැඳෙන්නේ එක් sheet එකක values පමණයි; formatting සහ formulas නැති වේ.',
      ],
    },
    {
      title: 'ඉක්මනින් ගමන් කිරීම',
      keys: [
        'Data වල කෙළවරට පනින්න',
        'Data වල කෙළවර දක්වා select කරන්න',
        'A1 වෙත / අවසන් වරට භාවිත කළ cell එකට යන්න',
        'පෙර / ඊළඟ worksheet එක',
        'මුළු column එකම select කරන්න',
        'මුළු row එකම select කරන්න',
        'Cell එකකට Go To',
      ],
      tip: 'Ctrl + Arrow හිස් cells වලදී නවතින නිසා, ඔබේ data වල හිඩැස් සොයා ගැනීමටත් එය උදව් වේ.',
    },
  ],
  tasks: {
    explore: {
      title: 'Sheets ගවේෂණය කරන්න',
      steps: [
        '**Start Here** sheet එක කියවන්න.',
        '**Data** සහ **Output** sheets වෙත යන්න. Excel හිදී ඊළඟ sheet එකට යාමට [[Ctrl + Page Down]] ඔබන්න.',
      ],
      hints: [
        'Sheet tabs ඇත්තේ grid එකට පහළිනි.',
        'ඔබේ browser එක browser tabs මාරු කිරීමට Ctrl + Page Down භාවිත කරන්නට පුළුවන්. එසේ නම්, මෙහි sheet tabs click කර, shortcut එක සැබෑ Excel හිදී භාවිත කරන්න.',
      ],
      success: 'සෑම tab එකක්ම වෙනම worksheet එකකි, ඒ සියල්ල එකම workbook එකට අයත් වේ.',
    },
    range: {
      title: 'Range එකක් select කරන්න',
      steps: [
        '**Data** sheet එකේ `D2:E5` range එක select කරන්න: **D2** click කර, **E5** දක්වා ඇදගෙන යන්න (නැත්නම් [[Shift]] අල්ලාගෙන E5 click කරන්න).',
        'Status bar එක බලන්න. **Count** 8 විය යුතුයි.',
      ],
      hints: ['Range එකක් ලියන්නේ පළමු cell : අවසාන cell ලෙසයි. D2:E5 මගින් D–E columns සහ 2–5 rows ආවරණය වේ.'],
      success: 'D2:E5 යනු columns 2 × rows 4 = cells 8 කි. Status bar එක ඔබ වෙනුවෙන් ඒවා ගණන් කළා.',
    },
    jump: {
      title: 'Data වල අවසානයට පනින්න',
      steps: ['Data sheet එකේ **A1** click කරන්න.', '[[Ctrl + Down]] ඔබන්න. ඔබ row 51 ට පැමිණිය යුතුයි.'],
      hints: ['Ctrl අල්ලාගෙන, Down Arrow key එක එක් වරක් ඔබන්න.', 'දැනටමත් ඉන් ඔබ්බට ගියාද? A1 වෙත ආපසු යාමට Ctrl + Home ඔබා නැවත උත්සාහ කරන්න.'],
      success: 'Scroll කරනවා වෙනුවට එක් keystroke එකක්. එය හිස් cell එකකට පෙර ඇති අවසාන පිරවූ cell එකේ නවතී.',
    },
    'select-all': {
      title: 'Keyboard එකෙන් සියලු data select කරන්න',
      steps: [
        '**A1** වෙත ආපසු යන්න ([[Ctrl + Home]]).',
        '[[Ctrl + Shift + Right]] ඔබා, ඉන්පසු [[Ctrl + Shift + Down]] ඔබන්න.',
        'Status bar එක පරීක්ෂා කරන්න: **Count: 255**.',
      ],
      hints: [
        'ඊතල ඔබන අතරතුර Ctrl සහ Shift දෙකම එකවර අල්ලාගෙන සිටින්න. Shift නිසා පනින ගමන්ම select වේ.',
        'A1:E51 select වී තිබිය යුතුයි: rows 51 × columns 5.',
      ],
      success: 'Count: 255 මගින් ඔබට මුළු table එකම ඇති බව තහවුරු වේ: header එකත් සමඟ rows 51 × columns 5.',
    },
    namebox: {
      title: 'Name Box එකෙන් පනින්න',
      steps: ['**Name Box** එක click කරන්න (formula bar එකට වම් පසින්, cell address එක පෙන්වන කොටුව).', '`G1` type කර [[Enter]] ඔබන්න.'],
      hints: ['මෙහිදී Name Box එකට යාමට Ctrl + G (හෝ F5) ද එබිය හැක.'],
      success: 'Name Box එක ඕනෑම address එකක් සඳහා ක්‍රියා කරයි, D500 හෝ D2:E5 වැනි range එකක් සඳහා වුවද.',
    },
    'status-sum': {
      title: 'Status bar එක කියවන්න',
      steps: [
        'සියලු Qty values select කරන්න: **D2** click කර, [[Ctrl + Shift + Down]] ඔබන්න.',
        'Status bar එකේ **Sum** කියවන්න.',
        'කහ පැහැති **H3** cell එක click කර එම අංකය type කර, [[Enter]] ඔබන්න.',
      ],
      hints: ['D2:D51 හි quantities 50 ක් ඇත. Sum එක ඇත්තේ grid එකේ පහළ දකුණු පසිනි.'],
      success: 'Formula එකක් නොලියාම status bar එක ඉක්මන් එකතුවක් ලබා දෙයි. පාඩම 4 හිදී =SUM() මගින් එයම කරනවා.',
    },
  },
  msgs: {
    'You still need to visit: {0}.': 'ඔබ තවමත් යා යුතුයි: {0}.',
    'Data and Output': 'Data සහ Output',
    'Open the Data sheet first.': 'මුලින්ම Data sheet එක විවෘත කරන්න.',
    'You have {0} selected. Select D2:E5.': 'ඔබ {0} select කර ඇත. D2:E5 select කරන්න.',
    'You are on A51. Now get there with Ctrl + Down: press Ctrl + Home, then Ctrl + Down.':
      'ඔබ A51 හි සිටී. දැන් එතැනට Ctrl + Down මගින් යන්න: Ctrl + Home ඔබා, ඉන්පසු Ctrl + Down ඔබන්න.',
    'Click A1 on the Data sheet, then press Ctrl + Down Arrow.': 'Data sheet එකේ A1 click කර, ඉන්පසු Ctrl + Down Arrow ඔබන්න.',
    'Right range! Now do it with Ctrl + Shift + arrows instead of the mouse.': 'Range එක හරි! දැන් mouse එක වෙනුවට Ctrl + Shift + ඊතල මගින් එය කරන්න.',
    'You have {0} selected. Start at A1, then Ctrl + Shift + Right and Ctrl + Shift + Down.':
      'ඔබ {0} select කර ඇත. A1 සිට ආරම්භ කර, ඉන්පසු Ctrl + Shift + Right සහ Ctrl + Shift + Down ඔබන්න.',
    'Type G1 into the Name Box on the Data sheet and press Enter.': 'Data sheet එකේ Name Box එකට G1 type කර Enter ඔබන්න.',
    'H3 is still empty. Type the Sum you see in the status bar.': 'H3 තවමත් හිස්ය. Status bar එකේ ඔබ දකින Sum එක type කරන්න.',
    "H3 shows {0}, which isn't the Sum of D2:D51. Select D2:D51 and read Sum again.":
      'H3 හි {0} පෙන්වයි, එය D2:D51 හි Sum එක නොවේ. D2:D51 select කර Sum එක නැවත කියවන්න.',
  },
};

export default m1;
