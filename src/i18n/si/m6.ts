import type { ModuleSi } from '../course';

const m6: ModuleSi = {
  title: 'Print, share සහ හොඳ පුරුදු',
  tagline: 'Print කිරීම, එකට වැඩ කිරීම, ආරක්ෂාව සහ හොඳම පිළිවෙත්',
  learn: [
    {
      title: 'පළමු වරටම නිවැරදිව print කිරීම',
      body: [
        '**Orientation:** පළල data සඳහා Page Layout › Orientation › Landscape.',
        '**එක් පිටුවක පළලට ගැළපීම:** Page Layout › Width: 1 page, එවිට කිසිදු column එකක් අමතර පිටුවලට විසිර නොයයි.',
        '**Print Titles:** Page Layout › Print Titles › Rows to repeat at top: `$1:$1` මගින් සෑම පිටුවකම header එක යොදයි.',
        '**Print Area:** range එකක් select කරන්න › Page Layout › Print Area › Set, අවශ්‍ය දේ පමණක් print කිරීමට.',
        '**මුලින්ම preview කරන්න:** [[Ctrl + P]] මගින් print වන්නේ කුමක්දැයි හරියටම පෙන්වයි. එම තැනින්ම PDF ලෙස export කරන්න.',
      ],
    },
    {
      title: 'Share කිරීම, එකට වැඩ කිරීම සහ ආරක්ෂා කිරීම',
      body: [
        '**Link එකක් share කරන්න:** Share › Specific people › **Can view** හෝ **Can edit**. තවදුරටත් attachments අවශ්‍ය නැහැ.',
        '**Comments සහ @mentions:** right-click › New Comment ([[Shift + F2]]). @name type කළ විට එම පුද්ගලයාට cell එකට link එකක් සමඟ email එකක් යයි.',
        '**Version history:** File › Info › Version History මගින් පෙර පිටපතක් ප්‍රතිස්ථාපනය කරයි.',
        '**Sheet එකක් protect කරන්න:** මුලින්ම input cells unlock කරන්න ([[Ctrl + 1]] › Protection › Locked untick කරන්න), ඉන්පසු Review › Protect Sheet. වෙනස් කළ හැක්කේ unlock කළ cells පමණයි.',
      ],
    },
    {
      title: 'හොඳ spreadsheet පුරුදු',
      table: {
        head: ['කරන්න', 'වළකින්න'],
        rows: [
          ['පැහැදිලි, අද්විතීය නම් සහිත එක් header row එකක්', 'Data තුළ හිස් rows හෝ columns'],
          ['එක් column එකකට එක් වර්ගයක data', 'Data ranges තුළ merge කළ cells'],
          ['Data, ගණනය කිරීම්, වාර්තාව සඳහා වෙනම sheets', 'Formulas තුළට type කළ අංක (=D2*1.075)'],
          ['අනුපාත සහ ඉලක්ක label කළ cells වල', 'එක් sheet එකක tables කිහිපයක්'],
          ['සෑම ලැයිස්තුවකටම Tables (Ctrl + T)', 'Status සලකුණු කිරීමට වර්ණය පමණක් භාවිත කිරීම'],
        ],
      },
    },
    {
      title: 'ඉගෙන ගැනීමට වටින shortcuts',
      keys: [
        'Data වල කෙළවරට පනින්න',
        'කෙළවර දක්වා select කරන්න',
        'පහළට පුරවන්න',
        'අද දිනය ඇතුළත් කරන්න',
        'Format Cells',
        'AutoSum',
        'Format as Table',
        '$ references මාරු කරන්න',
        'Filters සක්‍රිය / අක්‍රිය',
        'Print preview',
      ],
      tip: 'Shortcuts තුනක් තෝරා සතියක් භාවිත කරන්න. Ctrl + Arrow, Ctrl + T සහ F4 වලින් විශාලතම ප්‍රතිලාභය ලැබේ.',
    },
  ],
  tasks: {
    print: {
      title: 'වාර්තාව print කිරීමට සකසන්න',
      steps: [
        'මුලින්ම [[Ctrl + P]] ඔබන්න: වාර්තාව අමතර පිටුවලට විසිරී ඇති අතර පසු පිටුවල headers නැත. Preview එක වසන්න.',
        '**Page Layout › Orientation › Landscape**.',
        '**Page Layout › Width › 1 page**.',
        '**Page Layout › Print Titles**: Rows to repeat at top `$1:$1`. OK.',
        'නැවත [[Ctrl + P]] ඔබා පිටු පෙරළා බලන්න: සෑම පිටුවකම header row එක ඇත.',
      ],
      hints: [
        'Check එක සොයන්නේ සැකසුම් තුනම කළ පසු කළ Print Preview එකකි.',
        'පිටු අතර යාමට පිටුවට යටින් ඇති ඊතල (හෝ Page Down) භාවිත කරන්න.',
      ],
      success: 'Landscape, එක් පිටුවක පළල, සෑම පිටුවකම headers: පළමු වරටම නිවැරදිව print වේ.',
    },
    share: {
      title: 'View-only link එකක් share කරන්න',
      steps: [
        '**Share** click කරන්න (ribbon එකේ ඉහළ දකුණු පසින්).',
        '**Specific people** යටතේ, සහකරුවෙකුගේ නමක් type කර, **Can view** සකසා, **Send** click කරන්න.',
        'පුහුණුව පමණයි: ඇත්තටම කිසිවක් යවන්නේ නැහැ.',
      ],
      hints: ['Can view යනු ඔවුන්ට කියවීමට සහ comment කිරීමට හැකි නමුත් කිසිවක් වෙනස් කළ නොහැකි බවයි.'],
      success: 'පිටපත් email කරනවාට වඩා එක් shared ගොනුවකට link එකක් හොඳයි: සෑම කෙනෙකුම නවතම version එක දකී.',
    },
    comment: {
      title: '@mention එකක් සහිත comment එකක්',
      steps: [
        'වාර්තාවේ ඉහළම Qty එක සොයන්න (ඉඟිය: column F click කර බලන්න, නැත්නම් පිටපතක් sort කරන්න).',
        'එම Qty cell එක right-click කරන්න › **New Comment** (හෝ [[Shift + F2]]).',
        '`@Ama great output on L03 – what changed?` වැනි දෙයක් type කර **Post** click කරන්න.',
      ],
      hints: ['ඉහළම output එක 1,420 වේ.', 'Comments cell එකක් මත රැඳේ; දම් පැහැති කෙළවරක් මගින් ඒවා සලකුණු කරයි.'],
      success: '@mention එක මගින් ඔබේ සගයාට එම cell එකටම link එකක් සහිත email එකක් යවයි.',
    },
    protect: {
      title: 'Inputs unlock කර, sheet එක protect කරන්න',
      steps: [
        'කහ පැහැති input cells **B2:C6** select කරන්න.',
        '[[Ctrl + 1]] ඔබන්න › **Protection** › **Locked** untick කරන්න › OK. (නැත්නම් Home › Format › Lock Cell.)',
        '**Review › Protect Sheet** › OK.',
        'D2 හි type කිරීමට උත්සාහ කරන්න: Excel ප්‍රතික්ෂේප කරයි. B2 හි type කරන්න: එය ක්‍රියා කරයි.',
      ],
      hints: [
        'පෙරනිමියෙන් සෑම cell එකක්ම lock කර ඇත, නමුත් locking ක්‍රියාත්මක වන්නේ sheet එක protect කළ පසුවයි.',
        'මුලින්ම unlock කරන්න, ඉන්පසු protect කරන්න. පසුව දේවල් වෙනස් කිරීමට: Review › Unprotect Sheet.',
      ],
      success: 'අයට කහ cells පිරවිය හැකි නමුත් formulas කැඩිය නොහැක.',
    },
    habits: {
      title: 'Quiz: හොඳ spreadsheet පුරුදු',
      steps: ['පහත ප්‍රශ්න හතරට පිළිතුරු දෙන්න. හොඳ පුරුදු පිළිබඳ Learn සටහන් උදව් වේ.'],
      hints: ['වෙනත් කෙනෙකු workbook එක භාර ගත් විට සිදු වන්නේ කුමක්දැයි සිතන්න.'],
      success: 'මෙම පුරුදු නිසා workbooks විශ්වසනීය වන අතර වෙනත් කෙනෙකුට භාර ගැනීමට පහසු වේ.',
      quiz: [
        {
          q: '7.5% ඉලක්ක අනුපාතයක් formulas බොහොමයක භාවිත වේ. එය යෙදිය යුත්තේ කොතැනද?',
          options: ['සෑම formula එකකටම type කර, උදා. `=D2*1.075`', 'Label කළ එක් cell එකක, $ සමඟ reference කර (උදා. `=D2*(1+$B$1)`)', 'Comment එකක, අය දැනගන්නා ලෙස'],
          why: 'අනුපාතය වෙනස් වූ විට ඔබ label කළ එක් cell එකක් සංස්කරණය කරන අතර සෑම formula එකක්ම ඊට අනුගත වේ. Formulas තුළ සැඟවුණු අංක මඟ හැරේ.',
        },
        {
          q: 'ඔබේ ලැයිස්තුවේ මැද හිස් row එකක් ඇත. Sort හෝ filter කරන විට කුමක් සිදු වේද?',
          options: ['කිසිවක් නැත, Excel එය නොසලකයි', 'Excel එය වෙනම ලැයිස්තු දෙකක් ලෙස සලකා data වලින් අඩක් අත්හැරිය හැක', 'Excel හිස් row එක මකයි'],
          why: 'Excel “data” සොයා ගන්නේ කෙළවරවල් බැලීමෙනි. හිස් row එකක් කෙළවරක් වන නිසා, sorts, filters සහ PivotTables හට ඊට පහළ සියල්ල මඟ හැරිය හැක.',
        },
        {
          q: 'ප්‍රමාද වූ orders සලකුණු කිරීමට හොඳම ක්‍රමය කුමක්ද?',
          options: ['ප්‍රමාද rows රතු පාටින් වර්ණ ගන්වන්න', '“Late” / “On time” සහිත Status column එකක් (ඊට ඉහළින් වර්ණය එක් කළ හැක)', 'ප්‍රමාද rows bold කරන්න'],
          why: 'වර්ණය පමණක් පහසුවෙන් filter කිරීමට, COUNTIFS මගින් ගණන් කිරීමට හෝ සැමට කියවීමට නොහැක. Status column එකකට හැක; conditional formatting මගින් එයට වර්ණ දිය හැක.',
        },
        {
          q: 'Raw data, ගණනය කිරීම් සහ නිමි වාර්තාව තිබිය යුත්තේ කොතැනද?',
          options: ['සියල්ල එකට තිබෙන ලෙස එකම sheet එකක', 'වෙනම sheets වල', 'එකිනෙකාට email කරන වෙනම workbooks වල'],
          why: 'වෙනම sheets නිසා raw ලැයිස්තුව sort කිරීමට සහ PivotTables සඳහා පිරිසිදුව පවතින අතර, වාර්තාව print කිරීමට සහ share කිරීමට පහසු වේ.',
        },
      ],
    },
  },
  msgs: {
    'Set the orientation to Landscape.': 'Orientation එක Landscape ලෙස සකසන්න.',
    'Set Width to 1 page (Page Layout › Scale to Fit).': 'Width එක 1 page ලෙස සකසන්න (Page Layout › Scale to Fit).',
    'Set Print Titles: rows to repeat at top $1:$1.': 'Print Titles සකසන්න: rows to repeat at top $1:$1.',
    'All set. Now check it in Print Preview (Ctrl + P).': 'සියල්ල සූදානම්. දැන් එය Print Preview (Ctrl + P) හි පරීක්ෂා කරන්න.',
    'Open Share and send to someone.': 'Share විවෘත කර කෙනෙකුට යවන්න.',
    'Share with Specific people and set the permission to Can view.': 'Specific people සමඟ share කර permission එක Can view ලෙස සකසන්න.',
    'Add a comment first (right-click › New Comment).': 'මුලින්ම comment එකක් එක් කරන්න (right-click › New Comment).',
    'Put the comment on the row with the highest Qty (1,420).': 'ඉහළම Qty (1,420) ඇති row එක මත comment එක දමන්න.',
    'Mention someone with @name in the comment.': 'Comment එකේ @name මගින් කෙනෙකු mention කරන්න.',
    '{0} is still locked. Unlock B2:C6 first.': '{0} තවමත් lock වී ඇත. මුලින්ම B2:C6 unlock කරන්න.',
    'D{0} holds a formula and should stay locked.': 'D{0} හි formula එකක් ඇති නිසා එය lock වී තිබිය යුතුයි.',
    'Now protect the sheet: Review › Protect Sheet.': 'දැන් sheet එක protect කරන්න: Review › Protect Sheet.',
  },
};

export default m6;
