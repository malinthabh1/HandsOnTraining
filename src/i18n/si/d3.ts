import type { ModuleSi } from '../course';
import { PC_MSGS } from './pc-msgs';

const d3: ModuleSi = {
  title: 'File Explorer',
  tagline: 'Folders, නම් වෙනස් කිරීම, Recycle Bin, files ගෙනයාම, ZIPs, USB drives සහ OneDrive',
  learn: [
    {
      title: 'මඟ සොයා ගන්න',
      body: [
        '[[Win + E]] හෝ taskbar එකේ folder icon එක මගින් **File Explorer** විවෘත කරන්න.',
        'වම් පැත්තේ **navigation pane** එක: Home, OneDrive, Desktop, Downloads, Documents, Pictures, This PC (USB drives සමඟ) සහ Recycle Bin.',
        '**Address bar** එක ඔබ සිටින තැන පෙන්වයි: ආපසු ඉහළට යාමට එහි කොටසක් click කරන්න. **←** ආපසු යයි, **↑** එක folder එකක් ඉහළට යයි.',
        '**Search box** එක ඔබ සිටින folder එක search කරයි. `ext:.pdf` මගින් PDFs පමණක් සොයයි.',
      ],
    },
    {
      title: 'Folders සහ නම්',
      body: [
        'අලුත් folder එකක්: [[Ctrl + Shift + N]], නැත්නම් New ▾ › Folder. එහි නම type කර Enter ඔබන්න.',
        'නම වෙනස් කිරීම: file එක select කර [[F2]] ඔබන්න. Windows නම select කරන නමුත් **extension** එක (.docx, .pdf) select නොකරයි, එබැවින් file එක තවමත් නිවැරදි app එකේ විවෘත වේ.',
        'නම්වල \\ / : * ? " < > | තිබිය නොහැක',
      ],
      tip: 'View › Show › File name extensions මගින් extensions පෙන්වන නිසා report.pdf සහ report.docx වෙන් කර හඳුනාගත හැක.',
    },
    {
      title: 'Select කිරීම, ගෙනයාම සහ copy කිරීම',
      body: [
        'Click මගින් එකක් select කරයි. [[Ctrl]] + click මගින් files එකින් එක එක් කරයි හෝ ඉවත් කරයි. [[Shift]] + click මගින් files දෙකක් අතර ඇති සියල්ල select කරයි. [[Ctrl + A]] සියල්ල select කරයි.',
        '**ගෙනයාම**: [[Ctrl + X]] (cut), folder එකට ගොස්, [[Ctrl + V]] (paste). **Copy**: [[Ctrl + C]] ඉන්පසු [[Ctrl + V]].',
        'Drag කිරීමෙන් එකම drive එකේ files ගෙනයන අතර, වෙනත් drive එකකට (USB stick එකක් වැනි) copy කරයි.',
        'වැරැද්දක් කළාද? [[Ctrl + Z]] එය undo කරයි.',
      ],
    },
    {
      title: 'මකා දමා ආපසු ගන්න',
      body: [
        '[[Delete]] මගින් files **Recycle Bin** එකට යවයි. එය විවෘත කර, file එක select කර, එය තිබූ තැනට ආපසු දැමීමට **Restore** click කරන්න.',
        'USB drive එකකින් මකා දමන files Recycle Bin එකට නොයයි: ඒවා නැති වී යයි. [[Shift + Delete]] මගින් මකා දමන ඕනෑම දෙයක්ද එසේමය.',
      ],
    },
    {
      title: 'ZIP files, USB drives සහ OneDrive',
      body: [
        '**ZIP** file එකක එකට ඇසුරූ files ඇත. ඒවා සාමාන්‍ය folder එකකට ලිහීමට එය right-click කර › **Extract All**.',
        '**USB drive** එකක් This PC යටතේ පෙනේ. ඔබ අවසන් වූ විට, එය ගලවන්න පෙර **eject** කරන්න (right-click › Eject).',
        'OneDrive එක් එක් file එකේ තත්ත්වය පෙන්වයි: ☁ online පමණි (internet අවශ්‍යයි), ✓ මේ PC එකේ ඇත, ● සෑම විටම මේ device එකේ තබා ඇත. Offline අවශ්‍ය files සඳහා right-click › **Always keep on this device**.',
      ],
      keys: ['අලුත් folder එකක්', 'නම වෙනස් කිරීම', 'Copy, cut, paste', 'Undo', 'Recycle Bin එකට යැවීම', 'එක folder එකක් ඉහළට'],
    },
  ],
  tasks: {
    folder: {
      title: 'Documents තුළ Training folder එකක් හදන්න',
      steps: ['**File Explorer** විවෘත කර **Documents** වෙත යන්න.', '[[Ctrl + Shift + N]] ඔබන්න (නැත්නම් New ▾ › Folder).', '`Training` type කර [[Enter]] ඔබන්න.'],
      hints: ['Documents ඇත්තේ වම් පැත්තේ navigation pane එකේ ය.', 'ඔබ වෙනත් තැනක click කළා නම්, අලුත් folder එක select කර නම වෙනස් කිරීමට F2 ඔබන්න.'],
      success: 'එක් මාතෘකාවකට එක් folder එකක් files සොයා ගැනීම පහසු කරයි.',
    },
    rename: {
      title: 'Doc1 නම වෙනස් කර එහි extension එක තබා ගන්න',
      steps: ['Documents තුළ **Doc1** select කර [[F2]] ඔබන්න.', '`Line 3 checklist` type කර [[Enter]] ඔබන්න.'],
      hints: ['F2 මගින් නම පමණක් select කරයි, .docx නොවේ.', 'Extension එක වෙනස් කිරීම ගැන Windows අනතුරු අඟවන්නේ නම්, No තෝරා නැවත උත්සාහ කරන්න.'],
      success: 'පැහැදිලි නමක් ඇතුළත ඇත්තේ කුමක්දැයි කියයි. Extension එක Windows හට කුමන app එක එය විවෘත කරන්නේදැයි කියයි.',
    },
    bin: {
      title: 'File එකක් මකා, ඉන්පසු restore කරන්න',
      steps: ['Documents තුළ **Old draft** select කර [[Delete]] ඔබන්න.', '**Recycle Bin** එක විවෘත කර (navigation pane), Old draft select කර **Restore** click කරන්න.'],
      hints: ['Recycle Bin ඇත්තේ navigation pane එකේ පහළින්ම ය.', 'Restore මගින් file එක එය පැමිණි folder එකට ආපසු දමයි.'],
      success: 'Recycle Bin එක ඔබේ ආරක්ෂිත දැලයි, නමුත් මේ පරිගණකයේ ඇති files සඳහා පමණි.',
    },
    move: {
      title: 'Invoices දෙක Finance වෙත ගෙනයන්න',
      steps: ['**Downloads** වෙත යන්න.', '**Invoice 4471** click කර, ඉන්පසු **Invoice 4472** [[Ctrl]] + click කරන්න.', '[[Ctrl + X]] ඔබා, **Documents › Finance** විවෘත කර, [[Ctrl + V]] ඔබන්න.'],
      hints: ['දෙවන file එක click කරන අතරතුර Ctrl ඔබාගෙනම සිටින්න.', 'නැත්නම් select කළ files, Finance මතට drag කරන්න.'],
      success: 'Ctrl + click මගින් ඔබට අවශ්‍ය files හරියටම තෝරයි; cut සහ paste මගින් ඒවා ගෙනයයි.',
    },
    view: {
      title: 'දිනය අනුව sort කර Details view භාවිත කරන්න',
      steps: ['**Downloads** වෙත යන්න.', '**Sort ▾ › Date modified** click කරන්න.', '**View ▾ › Details** තෝරා ඇති බව තහවුරු කරගන්න.'],
      hints: ['නැත්නම් Date modified column heading එක click කරන්න.', 'Details මගින් නම, දිනය, වර්ගය සහ ප්‍රමාණය columns වල පෙන්වයි.'],
      success: 'අලුත්ම ඒවා මුලින්: ඔබ දැන් download කළ දේ සොයා ගැනීමට ඉක්මන්ම ක්‍රමය.',
    },
    zip: {
      title: 'Training photos extract කරන්න',
      steps: ['Downloads තුළ **Training photos** (ZIP file එකක්) right-click කර **Extract All** තෝරන්න.', '**Extract** click කරන්න.'],
      hints: ['ZIP files වල icon එකේ zipper එකක් ඇත.', 'අවසන් වූ විට extract කළ folder එක විවෘත වේ.'],
      success: 'ZIP එකක ඇති files මත වැඩ කිරීමට පෙර සෑම විටම extract කරන්න.',
    },
    usb: {
      title: 'USB drive එකෙන් copy කර, ඉන්පසු eject කරන්න',
      steps: ['**USB Drive (E:)** විවෘත කරන්න (navigation pane එකේ).', '**Line 4 plan**, **Documents** මතට drag කරන්න, නැත්නම් එය එහි copy කර paste කරන්න.', 'USB Drive (E:) right-click කර **Eject** තෝරන්න.'],
      hints: ['වෙනත් drive එකකට drag කිරීමෙන් file එක copy වේ: මුල් file එක USB drive එකේ රැඳේ.', 'Eject, taskbar එකේ ⏏ icon එකේද ඇත.'],
      success: 'ආරක්ෂිතව copy කර, ගලවන්න පෙර eject කළා.',
    },
    cloud: {
      title: 'Downtime log මේ device එකේ තබා ගන්න',
      steps: ['Documents තුළ **Downtime log** සොයන්න: එහි ☁ icon එකෙන් එය online පමණක් ඇති බව කියයි.', 'එය right-click කර **Always keep on this device** තෝරන්න.'],
      hints: ['Status column එක ඇත්තේ නම සහ දිනය අතර ය.', 'ඝන කොළ පාට tick එකක් යනු එය සෑම විටම මේ device එකේ ඇති බවයි.'],
      success: 'දැන් එය internet නැතිවද විවෘත වේ.',
    },
    ext: {
      title: 'File name extensions පෙන්වන්න',
      steps: ['**View ▾ › Show › File name extensions** click කරන්න.'],
      hints: ['එය View menu එකේ ඇති tick එකකි.'],
      success: 'දැන් file එකක් .pdf ද, .docx ද, නැත්නම් .exe වැනි අනපේක්ෂිත දෙයක්ද කියා දැකිය හැක.',
    },
    habits: {
      title: 'ඉක්මන් පරීක්ෂාව: හොඳ file පුරුදු',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['පරිගණකය කැඩුණොත් සිදු වන්නේ කුමක්දැයි සිතන්න.'],
      success: 'OneDrive වෙත save කරන්න, files පැහැදිලිව නම් කරන්න, USB drives eject කරන්න.',
      quiz: [
        {
          q: 'වැඩ files save කළ යුත්තේ කොතැනද?',
          options: ['Desktop එකේ', 'Backup වන OneDrive (Documents) තුළ', 'Downloads තුළ'],
          why: 'OneDrive cloud එකේ පිටපතක් තබා ගනී: පරිගණකය කැඩුණොත් ඔබේ files ආරක්ෂිතයි, ඕනෑම තැනක ඒවා විවෘත කළ හැක.',
        },
        {
          q: 'හොඳම file නම කුමක්ද?',
          options: ['Doc1.docx', 'final FINAL v2.docx', '2026-11 Line 3 output report.docx'],
          why: 'File එකේ ඇත්තේ කුමක්දැයි කියන්න, files පිළිවෙළට sort වන සේ දින මුලින් වර්ෂය-මාසය ලෙස දමන්න.',
        },
        {
          q: 'ඔබ USB drive එකකට files copy කර අවසන්. ඊළඟට?',
          options: ['එය ගලවන්න', 'මුලින් eject කර, ඉන්පසු ගලවන්න', 'පරිගණකය shut down කරන්න'],
          why: 'Eject මගින් සියල්ල drive එකට ලියැවී ඇති බව තහවුරු කරයි. ඉක්මනින් ගලවීමෙන් files කැඩිය හැක.',
        },
      ],
    },
  },
  msgs: PC_MSGS,
};

export default d3;
