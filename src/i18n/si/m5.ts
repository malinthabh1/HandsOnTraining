import type { ModuleSi } from '../course';

const m5: ModuleSi = {
  title: 'විශ්ලේෂණය සහ දෘශ්‍යකරණය',
  tagline: 'Sort, filter, data පිරිසිදු කිරීම, PivotTables සහ charts',
  learn: [
    {
      title: 'Sort සහ filter',
      body: [
        '**Data තුළ එක් cell එකක් click කරන්න**, මුළු column එකක් නොවේ: සෑම row එකක්ම එකට තබා ගැනීමට Excel මුළු range එකම හඳුනා ගනී.',
        '**ඉක්මන් sort:** Data › A→Z හෝ Z→A මගින් ඔබ click කළ column එක අනුව sort කරයි. **මට්ටම් කිහිපයක්:** Data › Sort › Add Level, උදා. Line අනුව, ඉන්පසු Date අනුව.',
        '**Filter:** [[Ctrl + Shift + L]] මගින් සෑම header එකකටම බොත්තම් එක් කරයි. Value අනුව filter කරන්න, නැත්නම් Number Filters › Top 10.',
      ],
      tip: 'SUM සැඟවුණු rows ද එකතු කරයි. `=SUBTOTAL(109,D2:D16)` (හෝ table එකක Total Row) එකතු කරන්නේ තවමත් පෙනෙන rows පමණයි.',
    },
    {
      title: 'ඔබේ data පිරිසිදු කර පාලනය කරන්න',
      body: [
        '**Find & Replace** ([[Ctrl + H]]) මගින් එකම වැරැද්ද සෑම තැනකම එකවර නිවැරදි කරයි.',
        'Helper column එකක **TRIM / UPPER / PROPER**, ඉන්පසු මුල් දත්ත මතට **Paste Values** ([[Ctrl + Shift + V]]).',
        '**Remove Duplicates** (Data tab) මගින් පුනරාවර්තන rows ස්ථිරවම මකයි: පිටපතක් මත වැඩ කරන්න.',
        '**Go To Special › Blanks** ([[F5]] › Special) මගින් සෑම හිස් cell එකක්ම select කරයි; අගයක් type කර ඒ සියල්ල පිරවීමට [[Ctrl + Enter]] ඔබන්න.',
        '**Data Validation › List** මගින් drop-down එකක් සාදන නිසා අයට තෝරාගත හැක්කේ වලංගු ඇතුළත් කිරීම් පමණයි.',
      ],
    },
    {
      title: 'PivotTables',
      body: [
        'ඔබේ data තුළ click කරන්න › **Insert › PivotTable** › New Worksheet › OK.',
        'Fields tick කරන්න, නැත්නම් ඒවා **Rows**, **Columns**, **Values** සහ **Filters** වෙත ඇදගෙන යන්න. Line, Rows වෙතත් Qty, Values වෙතත් දැමූ විට line අනුව “Sum of Qty” ලැබේ.',
        'Formula එකක් නොලියාම SUMIFS හා සමාන පිළිතුරු. Data වෙනස් වූ විට **Refresh** කරන්න (right-click › Refresh).',
        '**Slicer** එකක් (PivotTable Analyze › Insert Slicer) මගින් click කළ හැකි filter බොත්තම් ලබා දෙයි.',
      ],
    },
    {
      title: 'Chart එකක් තෝරා සෑදීම',
      table: {
        head: ['ප්‍රශ්නය', 'Chart'],
        rows: [
          ['කාණ්ඩ සංසන්දනය', 'Column හෝ bar'],
          ['කාලයත් සමඟ ප්‍රවණතාව', 'Line'],
          ['එක් සමස්තයක කොටස් (කොටස් ≤ 5)', 'Pie'],
        ],
      },
      body: [
        'Labels සහ numbers headers සමඟ select කරන්න › **Insert › Column**.',
        '**කාරණය කියන title එකක් ලියන්න:** “Chart 1” ට වඩා “L03 led output this week” හොඳයි. අනවශ්‍ය දේ ඉවත් කර (එක් series එකකට legend අවශ්‍ය නැහැ) **data labels** එක් කරන්න.',
      ],
    },
  ],
  tasks: {
    replace: {
      title: 'Line codes, Find & Replace කරන්න',
      steps: [
        'මේ ලැයිස්තුව වාර්තා තුනකින් එකතු කළ එකකි: සමහර lines `L02` වෙනුවට `Line-02` ලෙස ඇත.',
        '[[Ctrl + H]] ඔබන්න. Find what: `Line-`. Replace with: `L` (එවිට `Line-02`, `L02` බවට පත් වේ).',
        '**Replace All** click කරන්න.',
      ],
      hints: ['Replace All මගින් සෑම cell එකක්ම එකවර නිවැරදි කරයි; වෙනස් කළ ගණන Excel ඔබට කියයි.', 'ඉන්පසු column B හි තිබිය යුත්තේ L01–L05 පමණයි.'],
      success: 'Cells හයක් අතින් සංස්කරණය කරනවා වෙනුවට එක් පියවරක්, එයත් වැරදි නැතිව.',
    },
    styles: {
      title: 'Styles පිරිසිදු කරන්න: TRIM, UPPER, Paste Values',
      steps: [
        'Styles වල අනවශ්‍ය හිස්තැන් සහ කුඩා අකුරු ඇත (` st-221`). **E2** හි `=UPPER(TRIM(C2))` type කර අවසාන row එක දක්වා පහළට පුරවන්න.',
        'ප්‍රතිඵල copy කරන්න ([[Ctrl + C]]), **C2** click කර **Paste Values** කරන්න ([[Ctrl + Shift + V]], හෝ Home › Paste ▾ › Values).',
        'Helper column E මකන්න ([[Delete]]).',
      ],
      hints: ['Paste Values මගින් formulas නැතිව ප්‍රතිඵල පමණක් paste කරන නිසා, helper column එක මැකිය හැක.', 'සෑම style එකක්ම හරියටම ST-104, ST-221 හෝ ST-330 විය යුතුයි.'],
      success: 'Helper column → Paste Values → helper එක මකන්න: column එකක් පිරිසිදු කිරීමේ සම්මත ක්‍රමය.',
    },
    dups: {
      title: 'පුනරාවර්තන rows ඉවත් කරන්න',
      steps: [
        'දැන් codes පිරිසිදු නිසා, rows තුනක් හරියටම පුනරාවර්තන වේ.',
        'Data තුළ click කරන්න › **Data › Remove Duplicates**. සියලු columns tick කර තබන්න › OK.',
        'Excel මෙසේ වාර්තා කරයි: **3 duplicate values removed; 13 unique values remain**.',
      ],
      hints: [
        'මුලින්ම පිරිසිදු කිරීමේ tasks දෙක කරන්න: “Line-01” සහ “L01” ගැළපෙන තුරු ඒවා duplicates නොවේ.',
        'Remove Duplicates ස්ථිරයි. සැබෑ වැඩේදී, මුලින්ම sheet එක copy කරන්න.',
      ],
      success: 'පිරිසිදු, අද්විතීය rows 13 ක්. Duplicates පෙනෙන්නට සැලැස්වූයේ මුලින්ම පිරිසිදු කිරීමයි.',
    },
    blanks: {
      title: 'Go To Special මගින් හිස්තැන් පුරවන්න',
      steps: [
        '**D2** සිට අවසාන row එක දක්වා Qty cells select කරන්න.',
        '[[F5]] ඔබන්න › **Special…** › **Blanks** › OK. Select වී පවතින්නේ හිස් cells පමණයි.',
        '`0` type කර ඒ සියල්ල එකවර පිරවීමට [[Ctrl + Enter]] ඔබන්න.',
      ],
      hints: ['Home › Find & Select › Go To Special ද එයම කරයි.', 'Cells දෙකක් හිස්ය.'],
      success: 'Rows දහස් ගණනක වුවද Go To Special මගින් තත්පර කිහිපයකින් හිඩැස් සොයා ගනී.',
    },
    validation: {
      title: 'Line සඳහා drop-down ලැයිස්තුවක්',
      steps: [
        'Line cells **B2:B14** select කරන්න.',
        '**Data › Data Validation**. Allow: List. Source: `L01,L02,L03,L04,L05`. OK.',
        'B2 click කර එහි ඊතලය භාවිත කරන්න (හෝ [[Alt + Down]]). `L9` type කිරීමටත් උත්සාහ කරන්න: Excel එය ප්‍රතික්ෂේප කරයි.',
      ],
      hints: ['අයිතම කොමා මගින් වෙන් කරන්න.'],
      success: 'Validation මගින් නරක data මූලාශ්‍රයේදීම, පිරිසිදු කිරීමට පෙරම නවත්වයි.',
    },
    sort: {
      title: 'Line අනුව, ඉන්පසු Date අනුව sort කරන්න',
      steps: [
        'Data වල ඕනෑම **එක්** cell එකක් click කරන්න.',
        '**Data › Sort**. **Line** අනුව, A to Z sort කරන්න. **Add Level** click කරන්න: ඉන්පසු **Date** අනුව, Oldest to Newest. OK.',
      ],
      hints: [
        'එක් column එකක් පමණක් select නොකරන්න: අනෙක් columns තිබූ තැනම රැඳී rows අවුල් වේ.',
        'Row 2 විය යුත්තේ 02-Nov-26 දින L01; row 4 යනු 04-Nov-26 දින L01.',
      ],
      success: 'සෑම row එකක්ම එකට තබාගෙන මට්ටම් දෙකකින් sort කළා.',
    },
    filter: {
      title: 'L02 ට filter කර පෙනෙන දේ එකතු කරන්න',
      steps: [
        'Filter බොත්තම් සක්‍රිය කිරීමට [[Ctrl + Shift + L]] ඔබන්න.',
        '**Line** බොත්තම විවෘත කර, **(Select All)** untick කර, **L02** tick කරන්න, OK.',
        '**G1** හි (row 1 පෙනෙන ලෙසම පවතී), `=SUBTOTAL(109,D2:D16)` type කරන්න. **H1** හි `=SUM(D2:D16)` සමඟ සංසන්දනය කරන්න.',
      ],
      hints: [
        'SUBTOTAL 109 සැඟවුණු rows මඟ හරී; SUM එසේ නොකරයි.',
        'G1 හි 3,150 පෙන්විය යුතුයි.',
        'Filter එකට නොගැළපෙන rows 2–16 සැඟවී ඇති නිසා, formula එක row 1 හි type කරන්න.',
      ],
      success: 'Status bar එක සහ SUBTOTAL මගින් filter කළ එකතු පෙන්වයි. SUM තවමත් සියල්ල එකතු කරයි.',
    },
    top10: {
      title: 'ඉහළම දින 3 පෙන්වන්න',
      steps: [
        'Line filter එක ඉවත් කරන්න: එහි බොත්තම › **Clear Filter From “Line”**.',
        '**Qty** බොත්තම විවෘත කරන්න › **Number Filters › Top 10…** 10, `3` ලෙස වෙනස් කරන්න. OK.',
      ],
      hints: ['මුලින්ම L02 filter එක ඉවත් කරන්න, නැත්නම් ඔබට ලැබෙන්නේ L02 හි ඉහළම 3 පමණයි.'],
      success: 'Top 10 මගින් ඉහළම (හෝ පහළම) අයිතම ඕනෑම ගණනක් පෙන්විය හැක.',
    },
    freeze: {
      title: 'Header row එක freeze කරන්න',
      steps: ['**View › Freeze Panes › Freeze Top Row**.', 'පහළට scroll කරන්න: headers තිරය මතම රැඳේ.'],
      hints: ['Rows කිහිපයක් freeze කිරීමට, ඒවාට යටින් ඇති cell එක click කර Freeze Panes තෝරන්න.'],
      success: 'කොතරම් දුරට scroll කළත් headers පෙනෙන ලෙසම රැඳේ.',
    },
    pivot: {
      title: 'PivotTable: Line අනුව Qty',
      steps: [
        'Data වල ඕනෑම cell එකක් click කරන්න › **Insert › PivotTable** › New Worksheet › OK.',
        '**PivotTable Fields** pane එකේ, **Line** (Rows වෙත යයි) සහ **Qty** (Values වෙත යයි) tick කරන්න.',
        'ඔබට **Sum of Qty** ලැබේ: L01 3,730, L02 3,150, පාඩම 4 හි SUMIFS හා සමානයි.',
      ],
      hints: ['ලැයිස්තුවෙන් fields, Rows සහ Values කොටු වෙත ඇදගෙන යාමටද හැක.'],
      success: 'Rows හයක් වුවත් හය දහසක් වුවත්: එකම clicks කිහිපයයි.',
    },
    'pivot-cols': {
      title: 'Columns වෙත Date එක් කර, ඉන්පසු slicer එකක්',
      steps: [
        'Pivot sheet එකේ, **Date**, **Columns** කොටුවට ඇදගෙන යන්න: සෑම දිනයක්ම පැත්තෙන් පැත්තට දිස් වේ.',
        'Pivot cell එකක් select කර ඇති විට: **PivotTable Analyze › Insert Slicer** › **Style** › OK.',
        'PivotTable එක filter කිරීමට slicer එකේ **ST-221** click කරන්න.',
      ],
      hints: ['Field pane එක වසා දැමුවා නම් PivotTable Analyze › Field List මගින් නැවත විවෘත කරන්න.'],
      success: 'Slicers යනු ඕනෑම කෙනෙකුට click කළ හැකි filters වේ, වාර්තා සඳහා ඉතා යෝග්‍යයි.',
    },
    chart: {
      title: 'කාරණය කියන title එකක් සහිත column chart එකක්',
      steps: [
        '**A1:B6** select කරන්න (labels සහ numbers, headers සමඟ).',
        '**Insert › Column**.',
        'Chart title එක double-click කර `L03 led output this week` type කරන්න (හෝ Chart Design › Chart Title).',
        '**Chart Design › Add Chart Element › Data Labels**.',
      ],
      hints: ['එක් series එකකට legend එකක් අවශ්‍ය නැහැ.', 'හොඳ title එකක් නිගමනය කියන නිසා, කියවන්නාට එය තත්පරයකින් තේරේ.'],
      success: 'Title + data labels + අනවශ්‍ය දේ නැත: පණිවිඩය තත්පරයකින් තේරේ.',
    },
  },
  msgs: {
    'B{0} still says {1}.': 'B{0} හි තවමත් {1} ඇත.',
    'Right result, but try it with Find & Replace (Ctrl + H): that’s the skill here.':
      'ප්‍රතිඵලය හරි, නමුත් Find & Replace (Ctrl + H) මගින් උත්සාහ කරන්න: මෙහි පුහුණු වන කුසලතාව එයයි.',
    '{0} holds a formula. Paste Values over column C so it holds plain text.': '{0} හි formula එකක් ඇත. සරල text පමණක් රැඳෙන ලෙස column C මතට Paste Values කරන්න.',
    '{0} is “{1}”: still has spaces or small letters.': '{0} හි “{1}” ඇත: තවමත් හිස්තැන් හෝ කුඩා අකුරු ඇත.',
    'Nearly: clear the helper column E.': 'ආසන්නයි: helper column E මකන්න.',
    'There are still repeated rows. Clean B and C first, then Remove Duplicates.': 'තවමත් පුනරාවර්තන rows ඇත. මුලින්ම B සහ C පිරිසිදු කර, ඉන්පසු Remove Duplicates කරන්න.',
    'There are {0} rows. There should be 13.': 'Rows {0} ක් ඇත. 13 ක් තිබිය යුතුයි.',
    'Use Data › Remove Duplicates for this one.': 'මේ සඳහා Data › Remove Duplicates භාවිත කරන්න.',
    'D{0} is still blank.': 'D{0} තවමත් හිස්ය.',
    'Fill the blank quantities with 0.': 'හිස් quantities 0 න් පුරවන්න.',
    'Right result, but try Go To Special › Blanks: that’s the skill here.': 'ප්‍රතිඵලය හරි, නමුත් Go To Special › Blanks උත්සාහ කරන්න: මෙහි පුහුණු වන කුසලතාව එයයි.',
    'No drop-down covers B2:B14 yet.': 'B2:B14 ආවරණය වන drop-down එකක් තවම නැත.',
    'The list is {0}. It should be L01, L02, L03, L04, L05.': 'ලැයිස්තුව {0} වේ. එය L01, L02, L03, L04, L05 විය යුතුයි.',
    'Row {0} should be {1} on {2}-Nov-26. Sort by Line, then add a level for Date.':
      'Row {0} විය යුත්තේ {2}-Nov-26 දින {1} ය. Line අනුව sort කර, ඉන්පසු Date සඳහා level එකක් එක් කරන්න.',
    'Row {0} has the wrong Qty: the rows got scrambled. Undo (Ctrl + Z) and sort from one cell.':
      'Row {0} හි වැරදි Qty එකක් ඇත: rows අවුල් වී ඇත. Undo කර (Ctrl + Z) එක් cell එකකින් sort කරන්න.',
    'Use Data › Sort.': 'Data › Sort භාවිත කරන්න.',
    'Turn on the filter buttons first (Ctrl + Shift + L).': 'මුලින්ම filter බොත්තම් සක්‍රිය කරන්න (Ctrl + Shift + L).',
    'Filter the Line column to show only L02.': 'L02 පමණක් පෙන්වන ලෙස Line column එක filter කරන්න.',
    'Now type =SUBTOTAL(109,D2:D16) in G1.': 'දැන් G1 හි =SUBTOTAL(109,D2:D16) type කරන්න.',
    'G1 shows {0}. It should be 3,150.': 'G1 හි {0} පෙන්වයි. එය 3,150 විය යුතුයි.',
    'Use Qty › Number Filters › Top 10 and type 3.': 'Qty › Number Filters › Top 10 භාවිත කර 3 type කරන්න.',
    'It shows the top {0}. Change it to 3.': 'එය ඉහළම {0} පෙන්වයි. එය 3 ලෙස වෙනස් කරන්න.',
    'Another column is still filtered. Clear the Line filter.': 'තවත් column එකක් තවමත් filter වී ඇත. Line filter එක ඉවත් කරන්න.',
    'Freeze the top row (View › Freeze Panes).': 'ඉහළ row එක freeze කරන්න (View › Freeze Panes).',
    'Insert a PivotTable from this sheet’s data first.': 'මුලින්ම මේ sheet එකේ data වලින් PivotTable එකක් insert කරන්න.',
    'Put Line in Rows and Qty in Values (Sum).': 'Line, Rows තුළටත් Qty, Values (Sum) තුළටත් දමන්න.',
    'Drag Date into Columns.': 'Date, Columns තුළට ඇදගෙන යන්න.',
    'Insert a slicer on Style (PivotTable Analyze › Insert Slicer).': 'Style මත slicer එකක් insert කරන්න (PivotTable Analyze › Insert Slicer).',
    'The slicer should be on Style.': 'Slicer එක Style මත තිබිය යුතුයි.',
    'Click a style on the slicer to filter.': 'Filter කිරීමට slicer එකේ style එකක් click කරන්න.',
    'Insert a chart from A1:B6.': 'A1:B6 වලින් chart එකක් insert කරන්න.',
    'Use a column chart: it compares categories.': 'Column chart එකක් භාවිත කරන්න: එය කාණ්ඩ සංසන්දනය කරයි.',
    'The title is “{0}”. Make it say the point, e.g. “L03 led output this week”.':
      'Title එක “{0}” වේ. එය කාරණය කියන ලෙස සකසන්න, උදා. “L03 led output this week”.',
    '(none)': '(නැත)',
    'Add data labels (Chart Design › Add Chart Element).': 'Data labels එක් කරන්න (Chart Design › Add Chart Element).',
  },
};

export default m5;
