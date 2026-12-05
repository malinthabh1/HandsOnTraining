import type { ModuleSi } from '../course';

const m3: ModuleSi = {
  title: 'Formatting',
  tagline: 'Number formats, කියවීමට පහසු පිරිසැලසුම්, conditional formatting සහ tables',
  learn: [
    {
      title: 'Number formats: එකම අගය, වෙනස් පෙනුම',
      table: {
        head: ['Format', 'ගබඩා වී ඇති අගය', 'පෙන්වන ආකාරය'],
        rows: [[], [], [], ['Percentage', '0.2564', '26% හෝ 25.6%'], [], ['Text', '00123', '00123 (බිංදු රැඳේ)']],
      },
      tip: 'Formatting මගින් වෙනස් වන්නේ අගයක් **පෙනෙන** ආකාරය පමණයි, අගය කිසිවිටෙක නොවේ. ගණනය කිරීම් සැමවිටම භාවිත කරන්නේ ගබඩා වී ඇති අගයයි. සියලු විකල්ප සඳහා [[Ctrl + 1]] මගින් Format Cells විවෘත වේ.',
    },
    {
      title: 'Format shortcuts',
      keys: ['Format Cells', 'Percentage, දශම නැතිව', 'Currency', 'Comma Style (දහස් වෙන් කරන කොමාව)', 'Bold'],
      tip: 'Home › Number › Increase Decimal / Decrease Decimal මගින් වරකට එක් දශමස්ථානයක් එක් කරයි හෝ ඉවත් කරයි.',
    },
    {
      title: 'Data කියවීමට පහසු කිරීම',
      body: [
        '**Headers කැපී පෙනෙන්න:** ලා පැහැති fill එකක් සහිත bold header row එකක්. එක් font එකක් සහ වර්ණ දෙකක් හෝ තුනක් පමණක් භාවිත කරන්න.',
        '**Merge කිරීමෙන් වළකින්න:** Merge වෙනුවට **Center Across Selection** භාවිත කරන්න. Cells select කර, [[Ctrl + 1]] › Alignment › Horizontal: Center Across Selection. පෙනුම එකමයි, නමුත් sort කිරීම හෝ copy කිරීම අවුල් නොකරයි.',
        '**Format Painter** එක් click එකකින් පෙනුමක් copy කරයි. **Home › Clear › Clear Formats** මගින් අවුල් වූ range එකක් සරල තත්ත්වයට ගෙන එයි.',
      ],
    },
    {
      title: 'Conditional formatting',
      body: [
        'Cell එකක අගය අනුව එහි පෙනුම ස්වයංක්‍රීයව වෙනස් කරන නිසා, ගැටලු ක්ෂණිකව කැපී පෙනේ. එය **Home › Conditional Formatting** හි ඇත.',
        '**Highlight Cells Rules:** greater than, less than, between, text contains, duplicates. **Top/Bottom Rules:** top 10, above average. **Data Bars** සහ **Color Scales** ප්‍රමාණය අනුව වර්ණ ගන්වයි.',
      ],
      tip: 'Cells වල percentages ඇති විට 95% (% ලකුණ සමඟ) type කරන්න: Excel විසින් 95% ගබඩා කරන්නේ 0.95 ලෙසයි.',
    },
    {
      title: 'Format as Table (Ctrl + T)',
      body: [
        'ඔබේ data වල ඕනෑම cell එකක් click කර [[Ctrl + T]] ඔබන්න. Banded rows, style කළ header එකක් සහ filter බොත්තම් එකවරම ලැබේ.',
        'Tables **ඔබේ data සමඟ වර්ධනය වේ**: ඊළඟ row එකේ හෝ column එකේ type කළ විට එය table එකට එක් වන නිසා, formulas, charts සහ PivotTables එයත් ඇතුළත් කරයි.',
        '**කියවීමට පහසු formulas:** `=B2/C2` වෙනුවට `=[@Qty]/[@Target]`, මුළු column එකටම ස්වයංක්‍රීයව පහළට පිරේ.',
        '**Table Design › Total Row** මගින් table එකට යටින් එකතුවක් එක් කරයි; සෑම cell එකකම Sum, Average, Count… සඳහා drop-down එකක් ඇත.',
      ],
    },
  ],
  tasks: {
    dates: {
      title: 'Dates, dates ලෙස පෙන්වන්න',
      steps: [
        'Date column එකේ `46328` පෙන්වයි: Excel විසින් 2026 නොවැම්බර් 2 ගබඩා කරන්නේ එලෙසයි.',
        '**A4:A8** select කරන්න.',
        '**Home › Number** හි format කොටුවෙන් **Short Date** තෝරන්න (නැත්නම් [[Ctrl + 1]] › Date භාවිත කරන්න).',
      ],
      hints: ['Dates යනු 1900 ජනවාරි 1 සිට ගණන් කළ අංක වේ. Format එක වෙනස් කිරීමෙන් වෙනස් වන්නේ පෙනුම පමණයි.', 'Cells වල 02-Nov-26 පෙන්විය යුතුයි.'],
      success: 'අගය වෙනස් නොවුණා, පෙනුම පමණයි. එක් date එකකින් තවත් date එකක් අඩු කළ හැක්කේ ඒ නිසයි.',
    },
    comma: {
      title: 'Quantities සඳහා Comma Style',
      steps: [
        '**D4:E9** select කරන්න (Qty සහ Target, එකතු ද සමඟ).',
        'Home › Number හි **Comma Style** ( **,** ) click කරන්න, නැත්නම් [[Ctrl + Shift + !]] ඔබන්න.',
        'අවශ්‍ය නම්: පූර්ණ සංඛ්‍යා `.00` නැතිව පෙන්වීමට **Decrease Decimal** දෙවරක් click කරන්න.',
      ],
      hints: ['Comma Style මගින් දහස් වෙන් කරන කොමාවක් එක් කරයි: 1250, 1,250.00 බවට පත් වේ.', 'D4 සිට E9 දක්වා සෑම cell එකකටම, එකතු ද ඇතුළුව, format එක අවශ්‍යයි.'],
      success: 'දහස් වෙන් කරන කොමා නිසා විශාල අංක ඉතා ඉක්මනින් කියවිය හැක.',
    },
    percent: {
      title: 'Efficiency ප්‍රතිශතයක් ලෙස, දශම 1 ක් සමඟ',
      steps: [
        '**F4:F9** select කරන්න. ඒවායේ 0.8909 වැනි ප්‍රතිඵල ඇත.',
        '[[Ctrl + Shift + %]] ඔබන්න (නැත්නම් Home › Number හි **%** click කරන්න).',
        'L02 හි **89.1%** පෙන්වන ලෙස **Increase Decimal** එක් වරක් click කරන්න.',
      ],
      hints: ['දශම නැති Percentage එක 89% පෙන්වයි. තවත් එක් දශමස්ථානයක් 89.1% ලබා දෙයි.', 'Increase Decimal යනු .0 → .00 සහ වමට යොමු වූ ඊතලයක් ඇති බොත්තමයි.'],
      success: '0.8909 ට වඩා 89.1% ඉතා ඉක්මනින් කියවිය හැකි අතර, ගණනය කිරීම් තවමත් සම්පූර්ණ අගය භාවිත කරයි.',
    },
    headers: {
      title: 'Header සහ total rows වලට style දෙන්න',
      steps: [
        'Headers **A3:F3** select කරන්න. ඒවා **bold** කර ([[Ctrl + B]]) ලා පැහැති **Fill Color** එකක් දෙන්න.',
        'Total row එක **A9:F9** select කර එය **bold** කරන්න.',
      ],
      hints: ['Fill Color යනු Home › Font හි ඇති තීන්ත බාල්දියයි. Text කියවිය හැකි වන ලෙස ලා වර්ණයක් තෝරන්න.', 'Cell Styles › Heading හෝ Total ද ක්‍රියා කරයි.'],
      success: 'පැහැදිලි header සහ total row එකක් මගින් data ආරම්භ වන සහ අවසන් වන තැන කියවන්නාට පෙන්වයි.',
    },
    'center-across': {
      title: 'Merge නොකර title එක මැදට ගන්න',
      steps: [
        '**A1:F1** select කරන්න.',
        '[[Ctrl + 1]] ඔබා, **Alignment** tab එක විවෘත කර **Horizontal** එක **Center Across Selection** ලෙස සකසන්න.',
        'දැන් title එක table එකට ඉහළින් ඇති අතර, සෑම cell එකක්ම තවමත් වෙනම cell එකකි.',
      ],
      hints: [
        'Merge & Center පෙනුමෙන් එකම වුවත් sort කිරීම, filter කිරීම සහ copy කිරීම අවුල් කරයි. Center Across Selection එසේ නොකරයි.',
        'මේ පුහුණුවේදී Home › Merge & Center මගින් එම dialog එකම විවෘත වේ.',
      ],
      success: 'Merge & Center හා සමාන පෙනුම, එහි කිසිදු ගැටලුවක් නැතිව.',
    },
    'cf-below': {
      title: '95% ට අඩු efficiency highlight කරන්න',
      steps: [
        'Efficiency ප්‍රතිඵල **F4:F8** select කරන්න.',
        '**Home › Conditional Formatting › Highlight Cells Rules › Less Than…**',
        '`95%` type කර **Light Red Fill with Dark Red Text** එලෙසම තබන්න. OK click කරන්න.',
      ],
      hints: ['% ලකුණ type කරන්න: 95 පමණක් නම් එහි තේරුම 9,500% යි.', 'රතු විය යුත්තේ L02 (89.1%) පමණයි.'],
      success: 'දැන් ගැටලු කැපී පෙනෙන අතර, අංක වෙනස් වන විට වර්ණය තනිවම update වේ.',
    },
    databars: {
      title: 'Quantities මත data bars',
      steps: ['**D4:D8** select කරන්න: lines පහේ quantities, total එක නොවේ.', '**Home › Conditional Formatting › Data Bars**, fill එකක් තෝරන්න.'],
      hints: ['Total එකත් ඇතුළත් වුවහොත්, එහි දිගු bar එක අනෙක්වා හකුළුවයි. D4:D8 පමණක් select කරන්න.'],
      success: 'Bars මගින් cells තුළම, එක බැල්මකින් values සංසන්දනය කළ හැක.',
    },
    table: {
      title: 'අවුල ඉවත් කර, Format as Table කරන්න',
      steps: [
        'මේ sheet එකේ අවුල් වර්ණ ඇත. **A1:D6** select කර **Home › Clear › Clear Formats** තෝරන්න. (Eff % හි % පෙනුමද නැති වේ: එය කමක් නැහැ.)',
        'Data වල ඕනෑම cell එකක් click කර [[Ctrl + T]] ඔබන්න. Range එක `$A$1:$D$6` බවත් “My table has headers” tick කර ඇති බවත් පරීක්ෂා කරන්න. OK.',
      ],
      hints: ['Clear Formats මගින් values තබාගෙන වර්ණ, borders සහ number formats ඉවත් කරයි.', 'Ctrl + L ද Ctrl + T හා සමානව ක්‍රියා කරයි.'],
      success: 'Banded rows, header එකක් සහ filter බොත්තම් එකවරම, තවද table එක ඔබේ data සමඟ වර්ධනය වේ.',
    },
    'table-grow': {
      title: 'Table එක වර්ධනය වන අයුරු බලන්න',
      steps: [
        '**E1** click කර, `Gap` type කර [[Enter]] ඔබන්න. Table එක අලුත් column එක ඇතුළත් කර ගනී.',
        '**E2** හි `=[@Qty]-[@Target]` type කර [[Enter]] ඔබන්න. (නැත්නම් `=` type කර B2 click කර, `-`, C2 click කරන්න.)',
        'Formula එක මුළු column එකම තනිවම පුරවයි.',
      ],
      hints: ['[@Qty] යනු “මේ row එකේ Qty” යන්නයි.', 'E3 (L02) හි -120 පෙන්විය යුතුයි.'],
      success: 'Calculated column එකක්: එක් formula එකක්, ස්වයංක්‍රීයව පහළට පිරේ, තවද එය සරල ඉංග්‍රීසියක් මෙන් කියවිය හැක.',
    },
    'total-row': {
      title: 'Total Row එකක් එක් කරන්න',
      steps: [
        'Table එක තුළ click කරන්න. Ribbon එකේ **Table Design** tab එක දිස් වේ.',
        '**Total Row** tick කරන්න.',
        '**Qty** යටින් ඇති total cell එක (B7) click කර, එහි drop-down ඊතලය විවෘත කර **Sum** තෝරන්න.',
      ],
      hints: ['සෑම Total Row cell එකකටම තමන්ගේම drop-down එකක් ඇත: Sum, Average, Count, Max, Min.', 'Qty total එක 5,840 විය යුතුයි.'],
      success: 'Total Row එක SUBTOTAL භාවිත කරන නිසා, filter කරන විට එකතු කරන්නේ තවමත් පෙනෙන rows පමණයි.',
    },
  },
  msgs: {
    '{0} still shows {1}. Give it a date format.': '{0} තවමත් {1} පෙන්වයි. එයට date format එකක් දෙන්න.',
    '{0} shows {1}. Give it Comma Style too.': '{0} හි {1} පෙන්වයි. එයටත් Comma Style දෙන්න.',
    '{0} shows {1}. Format it as a percentage.': '{0} හි {1} පෙන්වයි. එය percentage ලෙස format කරන්න.',
    'F5 shows {0}. Use Increase / Decrease Decimal until it shows 89.1%.': 'F5 හි {0} පෙන්වයි. 89.1% පෙන්වන තෙක් Increase / Decrease Decimal භාවිත කරන්න.',
    '{0} isn’t bold yet.': '{0} තවම bold නැහැ.',
    '{0} needs a fill colour.': '{0} ට fill colour එකක් අවශ්‍යයි.',
    '{0} in the total row isn’t bold yet.': 'Total row එකේ {0} තවම bold නැහැ.',
    '{0} isn’t set to Center Across Selection yet. Select all of A1:F1 first.':
      '{0} තවම Center Across Selection ලෙස සකසා නැත. මුලින්ම A1:F1 සියල්ල select කරන්න.',
    'No “Less Than” rule covers F4:F8 yet.': 'F4:F8 ආවරණය වන “Less Than” rule එකක් තවම නැත.',
    'The rule uses 95, which means 9,500%. Edit it to 95% (Conditional Formatting › Clear Rules, then try again).':
      'Rule එක 95 භාවිත කරයි, එහි තේරුම 9,500% යි. එය 95% ලෙස වෙනස් කරන්න (Conditional Formatting › Clear Rules කර, නැවත උත්සාහ කරන්න).',
    'The rule highlights values below {0}. It should be below 95%.': 'Rule එක highlight කරන්නේ {0} ට අඩු values ය. එය 95% ට අඩු විය යුතුයි.',
    'No data bars on D4:D8 yet.': 'D4:D8 මත තවම data bars නැත.',
    'The bars include the total in D9, so the line bars look tiny. Clear the rule (Conditional Formatting › Clear Rules) and select D4:D8 only.':
      'Bars වලට D9 හි total එකත් ඇතුළත් නිසා line bars ඉතා කුඩාවට පෙනේ. Rule එක ඉවත් කර (Conditional Formatting › Clear Rules) D4:D8 පමණක් select කරන්න.',
    '{0} still has its old colours. Clear Formats first.': '{0} හි තවමත් පැරණි වර්ණ ඇත. මුලින්ම Clear Formats කරන්න.',
    'There’s no table yet. Click inside the data and press Ctrl + T.': 'තවම table එකක් නැත. Data තුළ click කර Ctrl + T ඔබන්න.',
    'The table should cover A1:D6, the header row included.': 'Table එක header row එකත් ඇතුළුව A1:D6 ආවරණය කළ යුතුයි.',
    'Make the table first (previous task).': 'මුලින්ම table එක සාදන්න (පෙර task එක).',
    'The table doesn’t include column E yet. Type the header Gap in E1.': 'Table එකට තවම column E ඇතුළත් නැත. E1 හි Gap header එක type කරන්න.',
    '{0} shows “{1}”. It should be {2} (Qty − Target).': '{0} හි “{1}” පෙන්වයි. එය {2} (Qty − Target) විය යුතුයි.',
    'Turn on Total Row in Table Design first.': 'මුලින්ම Table Design හි Total Row සක්‍රිය කරන්න.',
    '{0} shows “{1}”. Pick Sum from its drop-down.': '{0} හි “{1}” පෙන්වයි. එහි drop-down එකෙන් Sum තෝරන්න.',
    'Use the drop-down in {0} rather than typing a number.': 'අංකයක් type කරනවා වෙනුවට {0} හි drop-down එක භාවිත කරන්න.',
  },
};

export default m3;
