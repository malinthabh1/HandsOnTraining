import type { ModuleSi } from '../course';
import { PBI_MSGS } from './pbi-msgs';

const b2: ModuleSi = {
  title: 'Data ලබාගෙන පිරිසිදු කිරීම',
  tagline: 'Data වලට සම්බන්ධ වී Power Query හි එක් වරක්, නිවැරදිව පිරිසිදු කරන්න',
  learn: [
    {
      title: 'Get data',
      table: {
        head: ['Source', 'ඉඟිය'],
        rows: [
          ['Excel workbook', 'මුළු sheet එක නොව table එක තෝරන්න. File එක SharePoint හි තබන්න.'],
          ['SharePoint folder', 'එකම layout එක ඇති සියලු මාසික files එක table එකකට එකතු කරයි.'],
          ['SharePoint list', 'Power Apps සහ Microsoft Lists වලින් data.'],
          ['SQL Server / Azure SQL', 'Production සහ ERP data. ඔබට අවශ්‍ය tables පමණක් තෝරන්න.'],
          ['CSV / text', 'System exports. Delimiter එක සහ data types පරීක්ෂා කරන්න.'],
        ],
      },
      body: ['**Import** මගින් data model එකට පිටපත් කරයි (වේගවත්). **DirectQuery** මගින් සජීවීව කියවයි: ඉතා විශාල හෝ තත්‍ය කාලයට ආසන්න data සඳහා පමණි.'],
      tip: 'මේ පුහුණුවේදී sources හතරම දැනටමත් සම්බන්ධ කර ඇත. ඔබේ කාර්යය ඒවා පිරිසිදු කිරීමයි.',
    },
    {
      title: 'Power Query Editor',
      body: [
        '**Home › Transform data** මගින් එය විවෘත වේ. සෑම table එකක්ම වම් පැත්තේ **query** එකකි.',
        'Column header එකක් click කර transformation එකක් තෝරන්න: දකුණු පැත්තේ **Applied Steps** යටතේ step එකක් එක් වේ.',
        'Power Query සෑම refresh එකකදීම steps නැවත ධාවනය කරයි, එබැවින් ඔබ එක් වරක් පිරිසිදු කළ විට එය පිරිසිදුව පවතී. එම අවස්ථාවේ data බැලීමට step එකක් click කරන්න; එය අහෝසි කිරීමට step එකක් මකන්න.',
        '**Close & Apply** මගින් ප්‍රතිඵලය model එකට load කරයි.',
      ],
    },
    {
      title: 'පොදු පිරිසිදු කිරීමේ steps',
      table: {
        head: ['Step', 'කවදාද'],
        rows: [
          ['Remove columns', 'Report එකට අවශ්‍ය දේ පමණක් තබන්න. කුඩා වූ තරමට වේගවත්.'],
          ['Use first row as headers', 'Headers data ලෙස පැමිණි විට.'],
          ['Data type', 'Whole number, decimal, date, text: සෑම column එකකටම.'],
          ['Filter rows', 'Exports වලින් totals, හිස් rows සහ test rows ඉවත් කරන්න.'],
          ['Unpivot', 'සතියකට හෝ මාසයකට column එක බැගින් ඇති දේ rows බවට හරවන්න.'],
          ['Merge / Append', 'Merge = XLOOKUP මෙන් lookup columns. Append = tables එකට ඉහළින් ඉහළට දමන්න.'],
        ],
      },
    },
    {
      title: 'හොඳ පුරුදු',
      body: [
        'Source file එකේ නොව Power Query හි පිරිසිදු කරන්න. අනෙක් අයට තේරෙන සේ steps නම් කරන්න.',
        'Columns සහ rows හැකි ඉක්මනින් ඉවත් කරන්න. Queries වලට පැහැදිලි නම් දෙන්න: Output, Line, Date.',
        'අනෙක් queries වලට පමණක් data සපයන helper queries සඳහා **Enable load** off කරන්න.',
        'Desktop එකේ ඇති files, සෑම මසකම වෙනස් වන source layout එකක්, merged cells සහ source tables තුළ ඇති totals වළක්වන්න.',
      ],
    },
  ],
  tasks: {
    open: {
      title: 'Power Query Editor විවෘත කරන්න',
      steps: ['**Home** tab එකේ **Transform data** click කරන්න.', 'වම් පැත්තේ ඇති queries හතර බලන්න. **Sheet1** click කරන්න: production export එක.'],
      hints: ['Transform data ඇත්තේ Home tab එකේ Data group එකේය.'],
      success: 'සෑම query එකක්ම ඔබ load කරන table එකකි. අවුල් සහගත එක Sheet1 ය.',
    },
    headers: {
      title: 'පළමු row එක headers ලෙස භාවිත කරන්න',
      steps: ['**Sheet1** query එක select කරන්න.', 'Headers row 1 ලෙස පැමිණ ඇති අතර columns Column1, Column2… වේ.', '**Home › Use First Row as Headers** click කරන්න.'],
      hints: ['Button එක Home tab එකේ Transform group එකේ සහ Transform tab එකේ ඇත.'],
      success: 'Promoted Headers: පළමු row එක column නම් බවට පත් විය.',
    },
    name: {
      title: 'Query එක Output ලෙස නම් කරන්න',
      steps: ['දකුණු පැත්තේ **Query Settings** හි **Name** එක Sheet1 සිට `Output` ලෙස වෙනස් කරන්න.', '[[Enter]] ඔබන්න.'],
      hints: ['Query එකේ නම model එකේ table එකේ නම බවට පත් වේ.'],
      success: 'පැහැදිලි නම්: file එක ඊළඟට විවෘත කරන තැනැත්තා ඔබට ස්තුති කරයි.',
    },
    remove: {
      title: 'Shift සහ Remarks columns ඉවත් කරන්න',
      steps: ['**Shift** header එක click කර, ඉන්පසු [[Ctrl]] + click මගින් **Remarks** තෝරන්න.', '**Home › Remove Columns** click කරන්න.'],
      hints: ['Ctrl + click මගින් columns එකකට වඩා select කරයි.', 'වැරදි step එකක් Applied Steps හි bin icon එකෙන් මකන්න.'],
      success: 'Report එකට අවශ්‍ය දේ පමණක් තබන්න: කුඩා model එකක් වේගවත් model එකකි.',
    },
    filter: {
      title: 'Total row එක සහ හිස් rows filter කර ඉවත් කරන්න',
      steps: ['**LineID** header එකේ filter ඊතලය (▾) click කරන්න.', '**Total** සහ **(null)** untick කර, ඉන්පසු **OK** click කරන්න.'],
      hints: ['Preview එකේ අගට scroll කරන්න: export එක සමඟ හිස් row එකක් සහ Total row එකක් පැමිණ ඇත. මැද තවත් හිස් row එකක් ඇත.', 'හිස් rows සඳහා Remove Rows › Remove Blank Rows ද ක්‍රියා කරයි.'],
      success: 'Data තුළ ඇති totals සෑම sum එකක්ම දෙගුණ කරයි. Model එක totals තනිවම එකතු කරයි.',
    },
    types: {
      title: 'Data types සකසන්න',
      steps: [
        '**Date** header එකේ **ABC123** icon එක click කර **Date** තෝරන්න.',
        '**LineID**, **StyleID**, **Pieces**, **Target** සහ **Available min** select කර ([[Ctrl]] + click), ඉන්පසු **Data Type › Whole number**.',
      ],
      hints: ['Any (ABC123) යනු Power Query තවම type එක නොදන්නා බවයි: sums සහ dates ක්‍රියා නොකරයි.', 'Cells වල Error පෙන්වන්නේ නම්, Total හෝ හිස් rows තවමත් ඇත.'],
      success: 'සෑම column එකකටම නිවැරදි type එක ඇත, එබැවින් dates dates ලෙස sort වන අතර අංක එකතු වේ.',
    },
    unpivot: {
      title: 'Downtime table එක unpivot කරන්න',
      steps: [
        '**Downtime** query එක click කරන්න: සතියකට column එක බැගින්.',
        '**Line** column එක select කර, ඉන්පසු **Transform › Unpivot Columns › Unpivot Other Columns**.',
        '**Attribute** double-click කර එය `Week` ලෙස නම් කරන්න; **Value**, `Hours` ලෙස නම් කරන්න.',
        '**Hours**, **Decimal number** ලෙස සකසන්න.',
      ],
      hints: ['Unpivot Other Columns මගින් select කළ column එක තබාගෙන අනෙක් සියල්ල rows බවට හරවයි.', 'සතියකට column එකක් කියවීමට පහසු නමුත් filter කිරීමට සහ chart කිරීමට අපහසුයි.'],
      success: 'දිගු table එකක්: line සහ සතියකට එක row එක බැගින්. අලුත් සති rows වේ, අලුත් columns නොවේ.',
    },
    apply: {
      title: 'Close & Apply',
      steps: ['**Home › Close & Apply** click කරන්න.', '**Data** pane එක පරීක්ෂා කරන්න: Output, Line, Style සහ Downtime.'],
      hints: ['Close & Apply යනු Power Query හි Home tab එකේ පළමු button එකයි.'],
      success: 'පිරිසිදු කළ tables model එකේ ඇත. සෑම refresh එකකදීම Power Query එම steps නැවත කරයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: data ලබා ගැනීම',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['ඊළඟ මාසයේ report එක refresh වන විට කුමක් සිදුවේදැයි සිතන්න.'],
      success: 'SharePoint හි data, Power Query හි පිරිසිදු කර, types සකසා ඇත.',
      quiz: [
        {
          q: 'සෑම මසකම කම්හල එකම layout එකක් ඇති export එකක් එක SharePoint folder එකක save කරයි. ඒ සියල්ල එක table එකක් ලෙස load කරන connector එක කුමක්ද?',
          options: ['Excel workbook, file එකකට එක් වරක්', 'SharePoint folder', 'Text/CSV'],
          why: 'SharePoint folder connector එක එකම layout එක ඇති සෑම file එකක්ම එකතු කරයි. ඊළඟ මාසයේ file එක refresh වන විට ඇතුළත් වේ.',
        },
        {
          q: 'Import වෙනුවට DirectQuery භාවිත කළ යුත්තේ කවදාද?',
          options: ['සැමවිටම: එය වේගවත්', 'ඉතා විශාල හෝ තත්‍ය කාලයට ආසන්න data සඳහා', 'Excel files සඳහා'],
          why: 'Import මගින් data model එකට පිටපත් කරන අතර එය වේගවත්. DirectQuery භාවිත කරන්න අවශ්‍ය විට පමණි: ඉතා විශාල හෝ සජීවී data.',
        },
        {
          q: 'Source files තිබිය යුත්තේ කොහේද?',
          options: ['ඔබේ desktop එකේ', 'SharePoint හෝ OneDrive හි', 'Downloads folder එකේ'],
          why: 'Publish කළ report එකට refresh විය හැක්කේ service එකට ළඟා විය හැකි තැනකින් පමණි. ඔබේ laptop එක එවැන්නක් නොවේ.',
        },
      ],
    },
  },
  msgs: PBI_MSGS,
};

export default b2;
