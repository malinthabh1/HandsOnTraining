import type { ModuleSi } from '../course';
import { ADV_MSGS } from './adv-msgs';

const a2: ModuleSi = {
  title: 'උසස් formulas',
  tagline: 'XLOOKUP රටා, INDEX/MATCH, dynamic arrays, LET, SUMPRODUCT සහ අලුත් text functions',
  learn: [
    {
      title: 'මූලිකයෙන් ඔබ්බට XLOOKUP',
      body: [
        '**කොන්දේසි කිහිපයක්:** TRUE/FALSE arrays ගුණ කරන්න, එවිට සෑම කොන්දේසියක්ම සත්‍ය rows පමණක් 1 බවට පත් වේ, ඉන්පසු 1 සොයන්න: `=XLOOKUP(1,(B2:B9="L02")*(C2:C9="B"),D2:D9)` මගින් 470 ලැබේ.',
        '**අවසාන ගැළපීම:** 6 වන argument එක, search mode, -1 ලෙස දුන් විට පහළ සිට සොයයි: `=XLOOKUP("L01",B2:B9,D2:D9,,0,-1)` මගින් නවතම L01 entry එක, 600 ලැබේ.',
        '**දෙපැත්තට:** ඇතුළත XLOOKUP එක මුළු column එකක්ම ලබා දෙයි, පිටත එක එයින් row එක තෝරයි.',
      ],
    },
    {
      title: 'INDEX සහ MATCH',
      body: [
        'පැරණි files සෑම තැනම INDEX/MATCH භාවිත කරන අතර එය Excel හි සෑම version එකකම වැඩ කරයි, එබැවින් ඔබට එය කියවීමට හැකි විය යුතුයි.',
        '`MATCH("Feb",B12:D12,0)` මගින් Feb හි ස්ථානය (2) ලැබේ. `INDEX(range,row,column)` එම ස්ථානයේ ඇති දේ ලබා දෙයි.',
        'එකට: `=INDEX(B13:D15,MATCH("L03",A13:A15,0),MATCH("Feb",B12:D12,0))` මගින් පෙබරවාරියේ L03, 25,400 ලැබේ.',
      ],
    },
    {
      title: 'Dynamic arrays',
      body: [
        'එක් formula එකක්, පිළිතුරු බොහොමයක්: ප්‍රතිඵල පහළ සහ දකුණු පස cells වලට **spill** වේ. ඔබ edit කරන්නේ ඉහළ-වම් cell එක පමණයි.',
        'මුළු spill එකටම `#` මගින් යොමු වන්න: `=SUMIFS(D2:D9,B2:B9,N2#)` මගින් N2# හි සෑම line එකකටම එක් එකතුවක් ලැබෙන අතර අලුත් line එකක් ආ විට එය වර්ධනය වේ.',
        'යමක් අතරමග තිබේ නම්, formula එක **#SPILL!** පෙන්වයි. Cells හිස් කරන්න, එවිට එය නැවත spill වේ.',
      ],
      table: {
        head: ['Function', 'උදාහරණය', 'ලැබෙන්නේ'],
        rows: [
          ['FILTER', '`=FILTER(A2:D9,B2:B9="L02")`', 'L02 rows පමණයි'],
          ['SORT', '`=SORT(FILTER(A2:D9,B2:B9="L02"),4,-1)`', 'එම rows, විශාලතම Qty මුලින්'],
          ['UNIQUE', '`=UNIQUE(B2:B9)`', 'සෑම line එකක්ම එක් වරක්'],
          ['SEQUENCE', '`=SEQUENCE(12)`', '1 සිට 12 දක්වා අංක'],
        ],
      },
    },
    {
      title: 'LET, LAMBDA සහ SUMPRODUCT',
      body: [
        '**LET** දිගු formula එකක කොටස් නම් කරයි, එවිට සෑම කොටසක්ම එක් වරක් පමණක් ගණනය වන අතර formula එක වාක්‍යයක් සේ කියවේ: `=LET(earned,SUMPRODUCT(B19:B20,C19:C20),earned/(Operators*Minutes))`.',
        '**LAMBDA** formula එකක් ඔබේම function එකක් බවට පත් කරයි. එය Name Manager හි `EFF` ලෙස `=LAMBDA(qty,target,IF(target=0,0,qty/target))` සමඟ save කර, `=EFF(D2,E2)` භාවිත කරන්න.',
        '**SUMPRODUCT** row එකෙන් row එක ගුණ කර එකතු කරයි: උපයාගත් standard minutes `=SUMPRODUCT(B19:B20,C19:C20)`. එය කොන්දේසි සහිතව ගණන් කිරීමටත් හැකියි: `=SUMPRODUCT((B2:B9="L01")*(D2:D9>600))`.',
      ],
    },
    {
      title: 'Text සහ දින',
      body: [
        '`TEXTSPLIT` එක් අගයක් cells කිහිපයකට බෙදයි, `TEXTBEFORE` සහ `TEXTAFTER` separator එකකට පෙර හෝ පසු කොටස ලබා ගනී (-1 = අවසාන එක), `TEXTJOIN` ලැයිස්තුවක් එකතු කරයි.',
        '`WORKDAY.INTL(start,days,7)` සිකුරාදා–සෙනසුරාදා සති අන්තය (code 7) සමඟ වැඩ කරන දින එකතු කරයි. `EOMONTH` මාසයේ අවසානය දෙයි, `EDATE` සම්පූර්ණ මාස ගණනකින් ගෙන යයි.',
      ],
      tip: 'එක් අගයක් පිළිතුර තෝරන විට nested IFs වෙනුවට SWITCH භාවිත කරන්න: `=SWITCH(C2,"A","Morning","B","Evening","Unknown")`.',
    },
  ],
  tasks: {
    xlookup: {
      title: 'කොන්දේසි දෙකක් සහිත XLOOKUP, ඉන්පසු අවසාන ගැළපීම',
      steps: ['**G2** හි: `=XLOOKUP(1,(B2:B9="L02")*(C2:C9="B"),D2:D9)`', '**G3** හි: `=XLOOKUP("L01",B2:B9,D2:D9,,0,-1)`'],
      hints: ['අනුපිළිවෙළින් comma දෙකක් “if not found” හිස්ව තබයි.', 'පිළිතුරු: 470 සහ 600.'],
      success: 'සාමාන්‍ය VLOOKUP එකකට කළ නොහැකි lookups දෙකක්.',
    },
    'index-match': {
      title: 'INDEX සහ MATCH සමඟ දෙපැත්තට lookup',
      steps: ['**G12** හි: `=INDEX(B13:D15,MATCH("L03",A13:A15,0),MATCH("Feb",B12:D12,0))`'],
      hints: ['පළමු MATCH row එක සොයයි, දෙවැන්න column එක.', 'පෙබරවාරියේ L03 යනු 25,400.'],
      success: 'දැන් ඔබට ඕනෑම පැරණි workbook එකක lookups කියවිය හැක.',
    },
    spill: {
      title: 'L02 rows spill කරන්න, විශාලතම මුලින්',
      steps: ['**I2** හි: `=SORT(FILTER(A2:D9,B2:B9="L02"),4,-1)`', 'පිළිතුර තුළ cell එකක් click කරන්න: නිල් border එක spill එක පෙන්වයි.'],
      hints: ['4 යනු 4 වන column එක (Qty) අනුව sort කිරීම, -1 යනු විශාලතම මුලින්.', 'I2:L5 හිස්ව තබන්න, නැත්නම් #SPILL! ලැබේ.'],
      success: 'එක් formula එකකින් rows හතරක් සහ columns හතරක්.',
    },
    summary: {
      title: 'තනිවම ගොඩනැගෙන සාරාංශයක්: UNIQUE සහ N2#',
      steps: ['**N2** හි: `=SORT(UNIQUE(B2:B9))`', '**O2** හි: `=SUMIFS(D2:D9,B2:B9,N2#)`'],
      hints: ['N2# යනු N2 න් ආරම්භ වන මුළු spill එකයි.', 'L01 එකතුව 2,505 සහ L02 2,035.'],
      success: 'Data වලට අලුත් line එකක් එක් කරන්න, සාරාංශය තනිවම වර්ධනය වේ.',
    },
    'sumproduct-let': {
      title: 'SUMPRODUCT සමඟ efficiency, ඉන්පසු LET සමඟ එයම',
      steps: [
        '**G18** හි: `=SUMPRODUCT(B19:B20,C19:C20)/(Operators*Minutes)` (Operators සහ Minutes යනු J18 සහ J19 සඳහා නම් ය).',
        '**G19** හි එයම LET සමඟ ලියන්න: `=LET(earned,SUMPRODUCT(B19:B20,C19:C20),available,Operators*Minutes,earned/available)`',
        'දෙකම percentage එකක් ලෙස format කරන්න.',
      ],
      hints: ['උපයාගත් standard minutes: 320 × 12.5 + 150 × 18.2 = 6,730.', 'දෙකෙහිම ආසන්න වශයෙන් 77.9% පෙන්විය යුතුයි.'],
      success: 'එකම පිළිතුර, නමුත් LET version එක තමන්ම පැහැදිලි කරයි.',
    },
    'text-dates': {
      title: 'Text සහ වැඩ කරන දින',
      steps: ['**G23** හි: `=TEXTAFTER(G22,"|",-1)` (අගට ඇති වර්ණ code එක).', '**G24** හි: `=TEXTJOIN(", ",TRUE,UNIQUE(B2:B9))`', '**G25** හි: `=WORKDAY.INTL(DATE(2026,11,2),10,7)` සහ එය date එකක් ලෙස format කරන්න.'],
      hints: ['G23 හි BLK, G24 හි L01, L02 පෙන්වයි.', 'Code 7 යනු සිකුරාදා සහ සෙනසුරාදා සති අන්තයයි: පිළිතුර 16-Nov-26.'],
      success: 'තවත් LEFT(MID(FIND())) දාම අවශ්‍ය නැත.',
    },
    errors: {
      title: 'ප්‍රශ්නාවලිය: errors නිවැරදිව හැසිරවීම',
      steps: ['පහත ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['ඔබ බලාපොරොත්තු වන error එක පමණක් අල්ලන්න.'],
      success: 'සැබෑ වැරදි පෙනෙන පරිදි තිබේ; බලාපොරොත්තු වූ හිඩැස් හසුරුවයි.',
      quiz: [
        {
          q: 'Lookup එකකට line එක හමු නොවිය හැක. එම අවස්ථාව පමණක් සඟවා සැබෑ වැරදි තවමත් පෙන්වන formula එක කුමක්ද?',
          options: ['`=IFERROR(XLOOKUP(B2,A:A,C:C),"Not found")`', '`=IFNA(XLOOKUP(B2,A:A,C:C),"Not found")`', '`=XLOOKUP(B2,A:A,C:C)` සහ errors සුදු පාට කරන්න'],
          why: 'IFERROR අක්ෂර වැරදි (#NAME?) සහ මකා දැමූ columns (#REF!) ද සඟවයි. IFNA අල්ලන්නේ #N/A පමණි, එනම් සාමාන්‍ය “හමු නොවීම”. XLOOKUP හි 4 වන argument එකද එයම කරයි.',
        },
        {
          q: 'FILTER formula එකක් #SPILL! පෙන්වයි. සාමාන්‍ය හේතුව කුමක්ද?',
          options: ['Data වල errors ඇත', 'පිළිතුර spill විය යුතු cells වල යමක් type කර ඇත', 'FILTER හට කිසිවක් හමු නොවීය'],
          why: 'අතරමග ඇති cells හිස් කරන්න (warning එක click කරන්න › Select Obstructing Cells). FILTER හට කිසිවක් හමු නොවූ විට, 3 වන argument එක නොදුන්නොත් එය #CALC! පෙන්වයි.',
        },
        {
          q: 'ඔබ වෙනත් කෙනෙකුගේ sheet එකක් පරීක්ෂා කරයි. ප්‍රතිඵලය වෙනුවට සෑම formula එකක්ම පෙන්වන shortcut එක කුමක්ද?',
          options: ['Ctrl + 1 ට වමින් ඇති key එක (grave accent)', '[[Ctrl + Shift + F]]', '[[F9]]'],
          why: 'Ctrl + grave accent (1 ට වමින් ඇති key එක) formula view එක මාරු කරයි. ආපසු යාමට එය නැවත ඔබන්න.',
        },
      ],
    },
  },
  msgs: {
    ...ADV_MSGS,
    'Use XLOOKUP in G2 and G3.': 'G2 සහ G3 හි XLOOKUP භාවිත කරන්න.',
    'Use INDEX and MATCH in G12.': 'G12 හි INDEX සහ MATCH භාවිත කරන්න.',
    'Type the SORT(FILTER(…)) formula in I2.': 'I2 හි SORT(FILTER(…)) formula එක type කරන්න.',
    'Use UNIQUE in N2.': 'N2 හි UNIQUE භාවිත කරන්න.',
    'O2 should use SUMIFS with N2# as the criteria.': 'O2, N2# criteria ලෙස ගනිමින් SUMIFS භාවිත කළ යුතුයි.',
    'Use SUMPRODUCT in G18.': 'G18 හි SUMPRODUCT භාවිත කරන්න.',
    'Use LET in G19.': 'G19 හි LET භාවිත කරන්න.',
    'Format G18 and G19 as a percentage.': 'G18 සහ G19 percentage එකක් ලෙස format කරන්න.',
    'Use TEXTAFTER in G23.': 'G23 හි TEXTAFTER භාවිත කරන්න.',
    'Use TEXTJOIN in G24.': 'G24 හි TEXTJOIN භාවිත කරන්න.',
    'Use WORKDAY.INTL in G25.': 'G25 හි WORKDAY.INTL භාවිත කරන්න.',
    'Format G25 as a date.': 'G25 date එකක් ලෙස format කරන්න.',
  },
};

export default a2;
