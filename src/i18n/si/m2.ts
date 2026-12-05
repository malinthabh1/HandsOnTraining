import type { ModuleSi } from '../course';

const m2: ModuleSi = {
  title: 'Data ඇතුළත් කිරීම',
  tagline: 'Data වර්ග, සංස්කරණය, AutoFill, Flash Fill සහ paste කිරීම',
  learn: [
    {
      title: 'Data වර්ග හතර',
      table: {
        head: ['වර්ගය', 'පෙළගැසෙන්නේ', 'උදාහරණය'],
        rows: [
          ['Text', 'වමට'],
          ['Numbers (අංක)', 'දකුණට'],
          ['Dates සහ times', 'දකුණට (අංක ලෙස ගබඩා වේ)'],
          ['Formulas', 'ප්‍රතිඵලය පෙන්වයි'],
        ],
      },
      tip: 'වම් පසට පෙළගැසී ඇති අංකයක් text ලෙස ගබඩා වී ඇති අතර SUM එය මඟ හරී. කොළ පැහැති ත්‍රිකෝණය සොයා Convert to Number තෝරන්න.',
    },
    {
      title: 'ඇතුළත් කිරීම සහ සංස්කරණය',
      keys: [
        'තහවුරු කර පහළට / දකුණට යන්න',
        'Cell එක තුළම සංස්කරණය කරන්න (නැත්නම් double-click)',
        'අවලංගු කර මුල් අගය තබා ගන්න',
        'Select කළ සියලු cells එකවර පුරවන්න',
        'Undo / redo',
        'අන්තර්ගතය මකන්න, formatting තබා ගන්න',
      ],
      tip: 'Row එකක් දිගේ Tab භාවිතයෙන් type කර, ඉන්පසු Enter ඔබන්න: Excel ඔබ ආරම්භ කළ column එකට ආපසු යයි.',
    },
    {
      title: 'AutoFill සහ Flash Fill',
      body: [
        '**AutoFill:** රටාවක් දිගටම කරගෙන යාමට **fill handle** එක (selection එකේ පහළ දකුණු කෙළවරේ ඇති කුඩා කොටුව) ඇදගෙන යන්න: දින, මාස, පියවරක් සහිත අංක. Formulas copy වන්නේ ඒවායේ references ගැළපෙන ලෙස වෙනස් වෙමිනි.',
        'යාබද data අවසන් වන තෙක් පහළට පිරවීමට fill handle එක double-click කරන්න.',
        '**Flash Fill ([[Ctrl + E]]):** ඔබට අවශ්‍ය ප්‍රතිඵලයේ උදාහරණ එකක් හෝ දෙකක් type කළ විට ඉතිරිය Excel පුරවයි. ප්‍රතිඵල සැමවිටම පරීක්ෂා කරන්න, මන්ද එය ඔබේ උදාහරණ අනුව අනුමාන කරන නිසා.',
      ],
    },
    {
      title: 'Copy, paste සහ Paste Special',
      keys: ['Copy / cut / paste', 'Paste Special (Values, Formats, Transpose…)', 'Selection එකේ ඉහළ cell එකෙන් පහළට පුරවන්න'],
      tip: 'Paste Values මගින් formulas නැතිව ප්‍රතිඵල පමණක් ලැබේ; වෙනත් කෙනෙකුට සංඛ්‍යා යවන විට අවශ්‍ය වන්නේ එයයි.',
    },
    {
      title: 'මුල් බිංදු (leading zeros) සහ දිගු IDs',
      body: [
        'Excel විසින් `00123` අංක 123 බවට හරවයි. බිංදු තබා ගැනීමට, type කිරීමට *පෙර* cells **Text** ලෙස සකසන්න (Home › Number format › Text).',
        'Excel අංකයක ඉලක්කම් 15 ක් පමණක් තබා ගන්නා නිසා, barcodes සහ දිගු IDs ද text ලෙස ගබඩා කරන්න.',
      ],
    },
  ],
  tasks: {
    'autofill-series': {
      title: 'දින, අංක සහ මාස AutoFill කරන්න',
      steps: [
        '**B2** (Mon) click කර fill handle එක row 13 දක්වා පහළට ඇදගෙන යන්න.',
        'Excel හට පියවර දැකගත හැකි වන ලෙස **C2:C3** (10, 20) select කර, fill handle එක row 13 දක්වා පහළට ඇදගෙන යන්න.',
        '**D2** (Jan) row 13 දක්වා පුරවන්න. ඉඟිය: fill handle එක double-click කළ විට column A අවසන් වන තෙක් පුරවයි.',
      ],
      hints: [
        'Fill handle එක යනු selection එකේ පහළ දකුණු කෙළවරේ ඇති කුඩා කොටුවයි. Pointer එක තුනී + එකක් බවට පත් වේ.',
        'අංක සඳහා, මුලින්ම 10 සහ 20 දෙකම select කරන්න. එක් අංකයක් පමණක් නම් Excel එය copy කරයි පමණයි.',
        'Row 13 අවසන් විය යුත්තේ Fri, 120 සහ Dec ලෙසයි.',
      ],
      success: 'AutoFill හට දින, මාස සහ අංක පියවර මෙන්ම L01 → L02 වැනි codes ද හඳුනයි.',
    },
    'autofill-formula': {
      title: 'Fill handle එකෙන් formula එකක් copy කරන්න',
      steps: [
        '**E2** click කරන්න. Formula bar එකේ `=C2*10` පෙන්වයි.',
        'Formula එක row 13 දක්වා පහළට පිරවීමට fill handle එක double-click කරන්න (හෝ ඇදගෙන යන්න).',
        '**E13** click කර formula bar එක බලන්න: reference එක `C13` වෙත ගමන් කර ඇත.',
      ],
      hints: ['මුලින්ම column C හි අංක පුරවන්න, නැත්නම් formulas හිස් cells ගුණ කරයි.', 'E13 හි 1,200 සහ =C13*10 formula එක පෙන්විය යුතුයි.'],
      success: 'Relative references, formula එක සමඟ ගමන් කරයි. ඒවා ගමන් කිරීම $ මගින් නවත්වන්නේ කෙසේදැයි පාඩම 4 පෙන්වයි.',
    },
    'flashfill-names': {
      title: 'Flash Fill මගින් නම් First Last ලෙස සකසන්න',
      steps: [
        'Column A හි නම් export කර ඇත්තේ `SURNAME, First` ලෙසයි. අපට අවශ්‍ය ප්‍රතිඵලය **B2** හි පෙන්වයි: `Kasun Perera`.',
        '**B3** click කර [[Ctrl + E]] ඔබන්න.',
        'Excel පිරවූ සෑම නමක්ම පරීක්ෂා කරන්න.',
      ],
      hints: ['Excel හි Data › Flash Fill මෙන්, මෙහි ribbon එකේද Flash Fill (⚡ Flash Fill) ඇත.'],
      success: 'එක් උදාහරණයක් ප්‍රමාණවත් විය. Flash Fill ප්‍රතිඵල සරල values වේ: column A වෙනස් වුවත් ඒවා update නොවේ.',
    },
    'flashfill-initials': {
      title: 'ඔබේම උදාහරණය: මුලකුර සහ වාසගම',
      steps: [
        'මුලින්ම පෙර task එක අවසන් කරන්න. Column C සෑදෙන්නේ column B මතයි.',
        '**C2** හි `K. Perera` type කර [[Enter]] ඔබන්න.',
        '**C3** select කර ඇති විට [[Ctrl + E]] ඔබන්න.',
      ],
      hints: [
        'උදාහරණය හරියටම type කරන්න: කැපිටල් K, තිත, හිස්තැනක්, Perera.',
        'Flash Fill වැරදියට අනුමාන කළොත්, තවත් එක් row එකක් අතින් නිවැරදි කර නැවත Ctrl + E ඔබන්න.',
      ],
      success: 'එක් උදාහරණයකින් ඔබ Excel හට අලුත් රටාවක් ඉගැන්නුවා.',
    },
    'ctrl-enter': {
      title: 'Ctrl + Enter මගින් selection එකක් පුරවන්න',
      steps: ['මෙහි සියලු operators **A** shift එකේ වැඩ කරයි.', '**C2:C11** select කරන්න.', '`A` type කර [[Ctrl + Enter]] ඔබන්න (Enter පමණක් නොවේ).'],
      hints: ['Range එක select කිරීමට C2 click කර, ඉන්පසු Shift + click C11 කරන්න.', 'සාමාන්‍ය Enter එක cell එකක් පමණක් පුරවයි. Ctrl + Enter සියල්ලම පුරවයි.'],
      success: 'එක් වරක් type කරන්න, බොහෝ cells පුරවන්න. එක එක තෝරාගත් cells ඇතුළුව ඕනෑම selection එකක එය ක්‍රියා කරයි.',
    },
    'text-numbers': {
      title: 'Text ලෙස ගබඩා වූ අංක නිවැරදි කරන්න',
      steps: [
        '**B8** හි Total එක `=SUM(B2:B6)` වන අතර 3,550 පෙන්වයි. එය වැරදියි.',
        'කොළ පැහැති ත්‍රිකෝණයක් සහිතව **වමට** පෙළගැසී ඇති quantities සොයන්න. ඒවා text ලෙස ගබඩා වී ඇති නිසා SUM ඒවා මඟ හරී.',
        'ඒවා select කර, **!** අනතුරු ඇඟවීමේ බොත්තම click කර **Convert to Number** තෝරන්න.',
      ],
      hints: [
        'සියල්ල එකවර අල්ලා ගැනීමට B2:B6 select කර, ඉන්පසු ! බොත්තම භාවිත කරන්න.',
        'Status bar එක බලන්න: Count 5 ක් වුවද Sum එකතු කරන්නේ සැබෑ අංක පමණයි.',
        'නිවැරදි එකතුව 5,840 වේ.',
      ],
      success: 'Total එක 5,840 යි. Text-numbers සාමාන්‍යයෙන් එන්නේ වෙනත් systems හෝ PDFs වලින්, එබැවින් සෑම paste එකකට පසුවම alignment පරීක්ෂා කරන්න.',
    },
    'leading-zeros': {
      title: 'මුල් බිංදු තබා ගන්න',
      steps: ['**B2:B6** select කරන්න.', 'Ribbon එකේ **Number format** එක **Text** ලෙස සකසන්න.', 'Column C හි සෑම ID එකක්ම column B වෙත type කරන්න, උදාහරණයක් ලෙස `00123`.'],
      hints: [
        'මුලින්ම General cell එකක 00123 type කර බලන්න: Excel එය 123 බවට හරවයි.',
        'Type කිරීමට පෙර format එක සකසන්න. පසුව වෙනස් කළොත් බිංදු ආපසු එන්නේ නැත.',
        'IDs මත කොළ ත්‍රිකෝණය බලාපොරොත්තු විය යුතු දෙයකි. එය කරදරයක් නම් Ignore Error තෝරන්න.',
      ],
      success: 'IDs text ලෙසම පවතී. ඒවා එකතු කිරීමට නොවන නිසා එය නිවැරදියි.',
    },
  },
  msgs: {
    '{0} is still empty.': '{0} තවමත් හිස්ය.',
    '{0} shows "{1}" but should be "{2}".': '{0} හි "{1}" පෙන්වයි, නමුත් "{2}" විය යුතුයි.',
    'Right values, but try it with the fill handle: that is the skill here.': 'Values හරි, නමුත් fill handle එකෙන් උත්සාහ කරන්න: මෙහි පුහුණු වන කුසලතාව එයයි.',
    '{0} holds a typed value. It should hold the formula ={1}.': '{0} හි ඇත්තේ type කළ අගයකි. එහි ={1} formula එක තිබිය යුතුයි.',
    '{0} has ={1}. It should be ={2}.': '{0} හි ={1} ඇත. එය ={2} විය යුතුයි.',
    'The formulas are right, but finish column C first so E13 shows 1,200.':
      'Formulas හරි, නමුත් E13 හි 1,200 පෙන්වන ලෙස මුලින්ම column C සම්පූර්ණ කරන්න.',
    'Names are right. Now try clearing B3:B9 and let Ctrl + E do it.': 'නම් හරි. දැන් B3:B9 මකා, Ctrl + E මගින් එය කිරීමට ඉඩ දී බලන්න.',
    'All A. Now do it in one go: clear C2:C11 (Delete), select it, type A and press Ctrl + Enter.':
      'සියල්ල A. දැන් එක වරම කරන්න: C2:C11 මකන්න (Delete), එය select කර, A type කර Ctrl + Enter ඔබන්න.',
    'Still stored as text: {0}.': 'තවමත් text ලෙස ගබඩා වී ඇත: {0}.',
    'B8 should still hold the SUM formula. Press Ctrl + Z to undo.': 'B8 හි තවමත් SUM formula එක තිබිය යුතුයි. Undo කිරීමට Ctrl + Z ඔබන්න.',
    'The total shows {0}. It should be 5,840. Check the quantities weren’t changed.':
      'Total එක {0} පෙන්වයි. එය 5,840 විය යුතුයි. Quantities වෙනස් වී නැති බව පරීක්ෂා කරන්න.',
    '{0} shows {1}: the zeros were dropped. Set the cell to Text, then type {2} again.':
      '{0} හි {1} පෙන්වයි: බිංදු ඉවත් වී ඇත. Cell එක Text ලෙස සකසා, ඉන්පසු {2} නැවත type කරන්න.',
    '{0} shows "{1}" but should be {2}.': '{0} හි "{1}" පෙන්වයි, නමුත් {2} විය යුතුයි.',
  },
};

export default m2;
