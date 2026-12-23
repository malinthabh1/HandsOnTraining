import type { ModuleSi } from '../course';
import { PCI_MSGS } from './pci-msgs';

const di2: ModuleSi = {
  title: 'Files දක්ෂ ලෙස හැසිරවීම',
  tagline: 'Search filters, Explorer හි සැඟවුණු පහසුකම්, එකවර rename කිරීම, archives සහ OneDrive',
  learn: [
    {
      title: 'Filters සමඟ search කිරීම',
      body: ['File Explorer හි search box එක filters තේරුම් ගනී, එක search එකකට කිහිපයක් දැමිය හැක. ගැළපෙන ඉහළම folder එකෙන් search කරන්න: එය ඇතුළේ ඇති සෑම folder එකකම බලයි.'],
      table: {
        head: ['මෙය type කරන්න', 'සොයා ගන්නා දේ'],
        rows: [
          ['ext:.pdf', 'එක් file වර්ගයක්'],
          ['datemodified:this week', 'කාල සීමාවක් තුළ වෙනස් වූ files: today, last week, last month, this year'],
          ['size:>10MB', 'විශාල files (කුඩා ඒවාට size:<100KB)'],
          ['"line output"', 'හරියටම එම වචන පෙළ ඇති නම්'],
          ['kind:picture', 'File වර්ගයක්: picture, document, video, folder'],
          ['report NOT draft', 'වචනයක් අත්හරියි. OR මගින් දෙකෙන් එකක් සොයයි'],
        ],
      },
      tip: 'NOT සහ OR කැපිටල් අකුරෙන් ලියන්න. උදා: ext:.xlsx datemodified:this month NOT draft',
    },
    {
      title: 'File Explorer හි වැඩි දේ දැකීම',
      body: [
        '**Preview pane** ([[Alt + P]]) file එක විවෘත නොකරම එහි ඇති දේ පෙන්වයි. **Details pane** ([[Alt + Shift + P]]) එහි size, දින සහ එය share කර ඇති අය පෙන්වයි.',
        '**View › Show** හි **File name extensions** on කරන්න: `invoice.pdf.exe` වැනි, document එකක් ලෙස වෙස්වලාගත් program එකක් හඳුනා ගන්නේ එලෙසයි. **Hidden items** මගින් Windows සාමාන්‍යයෙන් සඟවන files පෙන්වයි.',
        '**Sort › Group by** කාර්යබහුල folder එකක් වර්ගය හෝ දිනය අනුව පිළිවෙළ කරයි. **Copy as path** ([[Ctrl + Shift + C]]) file එකක සම්පූර්ණ ලිපිනය copy කරයි, message එකක හෝ form එකක paste කිරීමට සූදානම්.',
      ],
    },
    {
      title: 'Files බොහොමයක් එකවර rename කිරීම',
      body: [
        'Files select කර, [[F2]] ඔබා, එක් නමක් type කර [[Enter]] ඔබන්න. Windows ඒවාට අංක දමයි: `Gemba photo (1)`, `(2)`, `(3)`… අංක ඔබට අවශ්‍ය පිළිවෙළට එන සේ මුලින්ම folder එක sort කරන්න. වහාම [[Ctrl + Z]] ඔබුවොත් සියල්ල undo වේ.',
      ],
      tip: 'නම් වල find සහ replace අවශ්‍යද? IT ඉඩ දෙන්නේ නම් PowerToys PowerRename එය කරයි.',
    },
    {
      title: 'Archives',
      body: [
        'Right-click › **Compress to** මගින් ZIP, 7z හෝ TAR file එකක් සාදයි. ZIP සෑම තැනකම විවෘත වේ, එබැවින් කෙනෙක් වෙනත් එකක් ඉල්ලන්නේ නැත්නම් එය භාවිත කරන්න. Archive එකක ඇතුළේ files කියවීමට පමණි: edit කිරීමට පෙර **Extract All** කරන්න.',
      ],
      tip: 'විශාල files සඳහා attachment එකකට වඩා OneDrive link එකක් හොඳයි.',
    },
    {
      title: 'දැන සිටිය යුතු OneDrive පහසුකම්',
      table: {
        head: ['පහසුකම', 'එය කරන දේ'],
        rows: [
          ['Free up space', 'Files online පමණක් තබයි, එබැවින් මේ PC එකේ ඉඩ නොගනී'],
          ['Always keep on this device', 'Internet නැතිව වැඩ කිරීමට පිටපතක් තබයි'],
          ['Version history', 'File එකක කලින් පිටපතක් ආපසු ගෙනෙයි'],
          ['Manage access', 'File එකක් විවෘත කළ හැක්කේ කාටදැයි පෙන්වා, ඔවුන් ඉවත් කරයි'],
          ['Online recycle bin', 'මැකූ OneDrive files web එකෙන් restore කරයි'],
          ['Add shortcut to My files', 'කණ්ඩායමක SharePoint folder එකක් ඔබේ OneDrive එකට දමයි'],
          ['Restore your OneDrive', 'වැරදීමකින් හෝ malware වලින් පසු සියල්ල දිනයකට ආපසු ගෙන යයි'],
        ],
      },
    },
  ],
  tasks: {
    search: {
      title: 'ගිය මාසයේ PDFs එක් search එකකින් සොයන්න',
      steps: ['File Explorer හි **Documents** විවෘත කරන්න.', 'Search box එකේ `ext:.pdf datemodified:last month` type කරන්න.', 'ප්‍රතිඵල තිරයේ තබන්න: වෙනස් folders තුනකින් හතරක් ඇත.'],
      hints: ['Search box එක ඇත්තේ File Explorer හි ඉහළ-දකුණේ ය.', 'මේ පරිගණකයේ අද දෙසැම්බර් 1 වැනිදා, එබැවින් ගිය මාසය නොවැම්බර් ය.'],
      success: 'Folders තුනකින් files හතරක්, එකක්වත් විවෘත නොකරම.',
    },
    filters: {
      title: 'Drafts අත්හරින්න',
      steps: ['තවමත් **Documents** තුළ, `report NOT draft kind:document` search කරන්න.', 'ප්‍රතිඵල දෙක තිරයේ තබන්න.'],
      hints: ['NOT කැපිටල් අකුරෙන් විය යුතුයි.', 'kind:document මගින් Reports folder එක අත්හරියි.'],
      success: 'ඔබේ ප්‍රතිඵල වලින් drafts සහ පිටපත් ඉවත් කිරීමට ඉක්මන්ම ක්‍රමය NOT ය.',
    },
    fake: {
      title: 'ව්‍යාජ invoice එක හඳුනා ගන්න',
      steps: [
        '**Downloads** විවෘත කර Preview pane ([[Alt + P]]) on කරන්න. ඇතුළේ ඇති දේ බැලීමට එක් එක් invoice එක click කරන්න.',
        'එකක preview එකක් නැත. **View › Show › File name extensions** on කර එහි සම්පූර්ණ නම බලන්න.',
        'ඇත්තටම program එකක් වන file එක මකන්න.',
      ],
      hints: ['සැබෑ invoice එකක් .pdf වලින් අවසන් වේ. Program එකක් .exe වලින් අවසන් වේ.', 'ව්‍යාජ එක select කර Delete ඔබන්න. එය විවෘත නොකරන්න.'],
      success: 'එය මුල සිටම Delivery invoice.pdf.exe ය. Extensions පෙනෙන විට ඒ උපක්‍රමයට ඔබ හසු නොවේ.',
    },
    tidy: {
      title: 'Folder එකක් group කර file එකක path එක යවන්න',
      steps: ['**Downloads** තුළ **Sort › Group by › Type** තෝරන්න.', '**Supplier price list** select කර [[Ctrl + Shift + C]] ඔබන්න.', '**Teams** හි **Rania Fernando** සමඟ chat එක විවෘත කර, path එක paste කර යවන්න.'],
      hints: ['Copy as path, right-click menu එකේත් ඇත.', 'Message box එකේ click කර, ඉන්පසු Ctrl + V ඔබන්න.'],
      success: '“ඒ file එක හරියටම කොහෙද?” කියා කිසිවෙකුට නැවත අසන්න අවශ්‍ය නැත.',
    },
    rename: {
      title: 'Photos පහක් එක වරෙන් rename කරන්න',
      steps: ['**Pictures › Gemba walk** විවෘත කරන්න.', 'Photos සියල්ල select කර ([[Ctrl + A]]) [[F2]] ඔබන්න.', '`Gemba photo` type කර [[Enter]] ඔබන්න.'],
      hints: ['Keys, File Explorer වෙත යන සේ මුලින්ම file list එකේ හිස් තැනක් click කරන්න.', 'වැරදුණාද? Ctrl + Z සම්පූර්ණ rename එකම undo කරයි.'],
      success: 'Files පහක්, එක නමක්, පිළිවෙළට අංක සමඟ.',
    },
    zip: {
      title: 'Photos compress කරන්න',
      steps: ['**Pictures** වෙත ඉහළට ගොස් **Gemba walk** folder එක right-click කරන්න.', '**Compress to › ZIP file** තෝරා, නම එලෙසම තැබීමට [[Enter]] ඔබන්න.'],
      hints: ['Compress to මතට mouse එක ගෙන ගිය විට තේරීම් ඒ අසලින් විවෘත වේ.', 'ZIP ඕනෑම පරිගණකයක විවෘත වේ. 7z සහ TAR සැමවිටම නොවේ.'],
      success: 'Photos පහම ඇති එක් file එකක්. මුල් පිටපත් තවමත් එතැනම ඇත.',
    },
    cloud: {
      title: 'පරණ folder එකක ඉඩ නිදහස් කරන්න',
      steps: ['**Documents** තුළ **2024 archive** folder එක right-click කරන්න.', '**Free up space** තෝරන්න. Files වලාකුළක් බවට මාරු වේ: ඒවා online පමණි.'],
      hints: ['Free up space ඇත්තේ menu එකේ පහළ කොටසේ ය.', 'Folder එක මකන්න එපා: online පමණක් ඇති files තවමත් ඔබේය.'],
      success: 'මේ PC එකේ gigabytes හයක් ආපසු, ඔබට අවශ්‍ය ඕනෑම විටක files විවෘත වේ.',
    },
    version: {
      title: 'ඊයේ plan එක ආපසු ගෙන, එය දැකිය හැක්කේ කාටදැයි බලන්න',
      steps: [
        'අද උදේ කෙනෙක් **December plan** හි වැඩි කොටසක් මකා ඇත. Documents තුළ එය right-click කර **Version history** තෝරන්න.',
        'Sam Silva 30/11/2026 දින save කළ version එක restore කරන්න.',
        'එය නැවත right-click කර, **Manage access** තෝරා, ආයතනයෙන් පිටත පුද්ගලයා ඉවත් කරන්න.',
      ],
      hints: ['සම්පූර්ණ එක කුමක්දැයි බැලීමට එක් එක් version එක යටතේ text එක කියවන්න.', 'Rania ගේ access එක එලෙසම තබන්න.'],
      success: 'Plan එක නැවත සම්පූර්ණයි, එය විවෘත කළ හැක්කේ නිවැරදි අයට පමණයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: files',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['අවශ්‍ය නම් filters table එක නැවත බලන්න.'],
      success: 'Search, rename, archive, share: files දැන් ඔබට රහසක් නොවේ.',
      quiz: [
        {
          q: 'ගිය සතියේ වෙනස් වූ Excel files සොයා ගන්නේ කුමන search එකද?',
          options: ['ext:.xlsx datemodified:last week', 'excel last week', 'kind:excel AND week'],
          why: 'ext: මගින් file වර්ගය ද, datemodified: මගින් කාලය ද සීමා කරයි. දෙකම එක search එකක දැමූ විට file එකක් දෙකටම ගැළපිය යුතුයි.',
        },
        {
          q: 'ඔබට 400 MB video එකක් සගයෙකුට යැවිය යුතුයි. හොඳම ක්‍රමය කුමක්ද?',
          options: ['Zip කර email එකකට attach කිරීම', 'OneDrive link එකක් share කිරීම', 'එය emails දහයකට බෙදීම'],
          why: 'Video එකක් zip එකකදී කුඩා වන්නේ ඉතා සුළුවෙන්, email වලට size සීමා ඇත. Link එකක් ඕනෑම size එකකට ක්‍රියා කරන අතර, පසුව access ඉවත් කළ හැක.',
        },
        {
          q: 'ඔබ OneDrive folder එකකට Free up space තෝරයි. දැන් files කොහෙද?',
          options: ['සදහටම මැකී ඇත', 'Recycle Bin එකේ', 'Online: ඒවා තවමත් පෙනෙන අතර, විවෘත කරන විට download වේ'],
          why: 'Free up space, files OneDrive හි තබා මේ PC එකේ පිටපත පමණක් ඉවත් කරයි. Always keep on this device එහි විරුද්ධ දේ කරයි.',
        },
      ],
    },
  },
  msgs: PCI_MSGS,
};

export default di2;
