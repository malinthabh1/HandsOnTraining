import type { ModuleSi } from '../course';

const m4: ModuleSi = {
  title: 'Formulas සහ functions',
  tagline: 'References, අත්‍යවශ්‍ය functions, IF, XLOOKUP, SUMIFS සහ errors',
  learn: [
    {
      title: 'Formula එකක ව්‍යුහය',
      body: [
        'සෑම formula එකක්ම ආරම්භ වන්නේ `=` ලකුණෙනි. `D2` යනු reference එකකි: එය D2 හි ඇති දේ භාවිත කරයි. `SUM( )` යනු වරහන් තුළ arguments සහිත function එකකි.',
      ],
      table: {
        head: ['Operator', 'අර්ථය', 'උදාහරණය'],
        rows: [
          ['+ -', 'එකතු කිරීම, අඩු කිරීම'],
          ['* /', 'ගුණ කිරීම, බෙදීම'],
          ['^', 'බලය (power)'],
          ['&', 'Text එකට එකතු කිරීම'],
          ['= > < >= <= <>', 'සංසන්දනය (TRUE/FALSE)'],
        ],
      },
      tip: 'මුලින්ම වරහන්, ඉන්පසු බල, ඉන්පසු × ÷, ඉන්පසු + −. `=2+3*4` හි ප්‍රතිඵලය 14; `=(2+3)*4` හි ප්‍රතිඵලය 20.',
    },
    {
      title: 'Relative සහ absolute references',
      body: [
        '`B2` යනු **relative** reference එකකි: formula එක copy කරන විට එය මාරු වේ. `$B$7` යනු **absolute** එකකි: එය සැමවිටම B7 වෙත යොමු වේ. `$B7` සහ `B$7` lock කරන්නේ column එක පමණක් හෝ row එක පමණක්.',
        'Cursor එක reference එකක් මත ඇති විට [[F4]] එබීමෙන් B7 → $B$7 → B$7 → $B7 ලෙස මාරු වේ.',
        'Point mode: formula එකක් type කරන අතරතුර cell එකක් click කළ විට (හෝ range එකක් ඇදගෙන ගිය විට) Excel ඔබ වෙනුවෙන් එහි address එක type කරයි.',
      ],
    },
    {
      title: 'අත්‍යවශ්‍ය functions',
      table: {
        head: ['Function', 'එය කරන්නේ', 'උදාහරණය'],
        rows: [
          ['SUM', 'අංක එකතු කරයි'],
          ['AVERAGE', 'අංකවල සාමාන්‍යය'],
          ['MIN / MAX', 'කුඩාම / විශාලම'],
          ['COUNT', 'අංක ගණන් කරයි'],
          ['COUNTA', 'හිස් නොවන cells ගණන් කරයි'],
          ['ROUND', 'නියමිත දශම ගණනකට වටයයි'],
        ],
      },
      tip: 'අංක column එකකට යටින් ඇති cell එක select කර ක්ෂණික SUM එකක් සඳහා [[Alt + =]] ඔබන්න.',
    },
    {
      title: 'IF, IFS සහ XLOOKUP',
      body: [
        '`=IF(test, if true, if false)` (පරීක්ෂාව, true නම් පෙන්වන දේ, false නම් පෙන්වන දේ), උදා. `=IF(B2>=C2,"On target","Below")`. Text යොදන්නේ double quotes තුළයි.',
        '`=IFS(E2>=1.05,"Excellent",E2>=1,"On target",TRUE,"Below")` මගින් මට්ටම් කිහිපයක් පිළිවෙළින් පරීක්ෂා කරයි.',
        '`=XLOOKUP(what, where to look, what to return, "if missing")` (සොයන දේ, සොයන තැන, ලබා දෙන දේ, නැති නම් පෙන්වන දේ), උදා. `=XLOOKUP(B2,$F$2:$F$4,$G$2:$G$4,"Not found")`. පහළට පුරවන විට lookup table එක ගමන් නොකරන ලෙස එය $ මගින් lock කරන්න.',
      ],
    },
    {
      title: 'SUMIFS, COUNTIFS, AVERAGEIFS',
      body: [
        'රටාව: `=SUMIFS(sum_range, criteria_range1, criteria1, …)`. එකතු කළ යුතු range එක මුලින්ම එයි, ඉන්පසු “කුමන column එකද” සහ “සොයන්නේ කුමක්ද” යන යුගල එයි.',
        'Operators යොදන්නේ quotes තුළයි: `">=1100"`. Date එකක් `&` මගින් එකතු කරන්න: `">="&DATE(2026,11,3)`.',
      ],
    },
    {
      title: 'Text, dates සහ errors',
      table: {
        head: ['ඔබ දකින්නේ', 'එහි තේරුම', 'නිවැරදි කරන ආකාරය'],
        rows: [
          ['#DIV/0!', 'බිංදුවෙන් හෝ හිස් cell එකකින් බෙදීම', 'Reference එක පරීක්ෂා කර, $ මගින් lock කරන්න'],
          ['#N/A', 'Lookup එකට ගැළපීමක් හමු නොවීය', 'අක්ෂර වින්‍යාසය සහ අමතර හිස්තැන් පරීක්ෂා කරන්න (TRIM)'],
          ['#NAME?', 'Excel හට නමක් හඳුනාගත නොහැක', 'Function එකේ අක්ෂර වින්‍යාසය නිවැරදි කරන්න හෝ quotes එක් කරන්න'],
          ['#VALUE!', 'වැරදි වර්ගයක්, උදා. sum එකක text', 'Text අංකයක් බවට හරවන්න'],
        ],
      },
      tip: 'TRIM අමතර හිස්තැන් ඉවත් කරයි, PROPER කැපිටල් අකුරු නිවැරදි කරයි, TEXT(A2,"mmm-yyyy") date එකක් text ලෙස පෙන්වයි, NETWORKDAYS.INTL(start,end,7) සිකුරාදා–සෙනසුරාදා සති අන්තයක් සහිතව වැඩ කරන දින ගණන් කරයි.',
    },
  ],
  tasks: {
    'sum-avg': {
      title: 'SUM, AVERAGE, MAX සහ MIN',
      steps: [
        '**E2** හි `=SUM(B2:B6)` type කර [[Enter]] ඔබන්න. ඉඟිය: `=SUM(` type කර, mouse එකෙන් B2:B6 මතින් ඇදගෙන යන්න.',
        '**E3**, **E4** සහ **E5** හි, එම range එකම මත **AVERAGE**, **MAX** සහ **MIN** භාවිත කරන්න.',
      ],
      hints: ['=AV type කිරීමට පටන් ගත් විට function නම සහ එහි arguments යටින් දිස් වේ.', 'පිළිතුරු: 5,840, 1,168, 1,310 සහ 980.'],
      success: 'Column B හි quantity එකක් වෙනස් කර, හතරම update වන අයුරු බලන්න.',
    },
    'count-round': {
      title: 'COUNT, COUNTA සහ ROUND',
      steps: [
        '**E6** හි, **COUNT** මගින් B2:B6 හි අංක ගණන් කරන්න.',
        '**E7** හි, **COUNTA** මගින් A2:A6 හි line නම් ගණන් කරන්න.',
        '**E8** හි, L01 හි efficiency එක දශම 1 ක් සහිත ප්‍රතිශතයක් ලෙස පෙන්වන්න: `=ROUND(B2/1200*100,1)`.',
      ],
      hints: ['COUNT ගණන් කරන්නේ අංක පමණයි; COUNTA හිස් නොවන ඕනෑම දෙයක් ගණන් කරයි.', 'E8 හි 104.2 පෙන්විය යුතුයි.'],
      success: 'COUNT සහ COUNTA අතර වෙනස බොහෝ දෙනා පටලවා ගනී: නම් column එකේ COUNT කළොත් 0 ලැබේ.',
    },
    absolute: {
      title: 'Total එක $ මගින් lock කරන්න',
      steps: [
        '**C2** හි `=B2/B7` type කර [[Enter]] ඔබන්න. එය C6 දක්වා පහළට පුරවන්න: පිටපත්වල #DIV/0! පෙන්වයි.',
        '**C2** වෙත ආපසු ගොස් [[F2]] ඔබන්න. Cursor එක `B7` මත තබා, එය `$B$7` කිරීමට [[F4]] ඔබන්න. [[Enter]] ඔබන්න.',
        'C2 නැවතත් **C6** දක්වා පහළට පුරවා, ඉන්පසු C2:C6 percentage ලෙස format කරන්න.',
      ],
      hints: ['$ නැතිව, C3 බවට පත් වන්නේ =B3/B8 ය, B8 හිස්ය.', 'C3 හි =B3/$B$7 තිබිය යුතු අතර 16.8% පෙන්විය යුතුයි.'],
      success: 'B2 සෑම row එකක් සමඟම ගමන් කළා; $B$7 එකම තැන රැඳී සිටියා. Excel හි දොර විවෘත කරන අදහස එයයි.',
    },
    if: {
      title: 'IF මගින් Status',
      steps: ['**D2** හි `=IF(B2>=C2,"On target","Below")` type කරන්න.', 'එය **D6** දක්වා පහළට පුරවන්න.'],
      hints: ['Text ප්‍රතිඵල double quotes තුළ යොදන්න.', 'L02 සහ L04 හි Below පෙන්විය යුතුයි.'],
      success: 'IF මගින් අංක, ඕනෑම කෙනෙකුට කියවිය හැකි තීරණයක් බවට හරවයි.',
    },
    ifs: {
      title: 'අමතර: IFS මගින් මට්ටම් තුනක්',
      steps: [
        'Column E හි සෑම line එකකම efficiency එක ඇත.',
        '**F2** හි `=IFS(E2>=1.05,"Excellent",E2>=1,"On target",TRUE,"Below")` type කර **F6** දක්වා පහළට පුරවන්න.',
      ],
      hints: ['IFS නවතින්නේ TRUE වන පළමු test එකෙනි. අවසාන TRUE එක ඉතිරි සියල්ල අල්ලා ගනී.', 'Excellent වන්නේ L03 (109%) පමණයි.'],
      success: 'IF තුළ IF තුළ IF වලට වඩා IFS පිළිවෙළයි.',
    },
    xlookup: {
      title: 'XLOOKUP මගින් buyer සොයන්න',
      steps: [
        '**C2** හි `=XLOOKUP(B2,$F$2:$F$4,$G$2:$G$4,"Not found")` type කරන්න.',
        'එය **C6** දක්වා පහළට පුරවන්න. ST-999 table එකේ නැති නිසා, #N/A වෙනුවට Not found පෙන්වයි.',
      ],
      hints: [
        'සොයන දේ (B2), සොයන තැන (Style column), ලබා දෙන දේ (Buyer column), නැති නම් පෙන්වන දේ.',
        '$ ලකුණු නැතිව, ඔබ පුරවන විට lookup table එක පහළට ලිස්සා යයි.',
      ],
      success: 'Lookups මගින් ලැයිස්තු දෙකක් සම්බන්ධ කරයි. පැරණි ගොනු එම කාර්යය සඳහා VLOOKUP භාවිත කරයි.',
    },
    sumifs: {
      title: 'කොන්දේසි සහිත එකතු',
      steps: [
        '**G2**: L01 සඳහා මුළු Qty: `=SUMIFS(C2:C7,B2:B7,"L01")`',
        '**G3**: 1,100 හෝ ඊට වැඩි වූ දින ගණන: `=COUNTIFS(C2:C7,">=1100")`',
        '**G4**: **AVERAGEIFS** මගින් L02 සඳහා සාමාන්‍ය Qty.',
        '**G5**: නොවැම්බර් 3 සිට L02 එකතුව: `=SUMIFS(C2:C7,B2:B7,"L02",A2:A7,">="&DATE(2026,11,3))`',
      ],
      hints: ['එකතු කළ යුතු හෝ සාමාන්‍යය ගත යුතු range එක මුලින්ම එයි, ඉන්පසු range + කොන්දේසි යුගල.', 'පිළිතුරු: 3,730, 4, 1,050 සහ 2,170.'],
      success: 'කිසිවක් filter හෝ sort නොකරම SUMIFS මගින් “කොතැනද කොපමණද…” යන්නට පිළිතුරු දෙයි.',
    },
    text: {
      title: 'TRIM සහ PROPER මගින් නම් පිරිසිදු කරන්න',
      steps: ['**B2** හි `=PROPER(TRIM(A2))` type කරන්න.', 'එය **B6** දක්වා පහළට පුරවන්න.'],
      hints: ['TRIM මගින් දෙකෙළවරේ හිස්තැන් සහ මැද ඇති දෙගුණ හිස්තැන් ඉවත් කරයි; PROPER සෑම වචනයකම මුල් අකුර කැපිටල් කරයි.'],
      success: 'Import කළ නම් බොහෝ විට අවුල් සහිතයි. අමතර හිස්තැන් නිසා lookups ද අසාර්ථක වේ.',
    },
    dates: {
      title: 'Dates: TEXT, දින අතර වෙනස, වැඩ කරන දින',
      steps: [
        '**E5**: ආරම්භක date එක මාසය-වර්ෂය text ලෙස පෙන්වන්න: `=TEXT(E3,"mmm-yyyy")`',
        '**E6**: dates අතර දින ගණන: `=E4-E3`',
        '**E7**: සිකුරාදා–සෙනසුරාදා සති අන්තයක් සහිත වැඩ කරන දින: `=NETWORKDAYS.INTL(E3,E4,7)`',
      ],
      hints: ['Dates අංක නිසා, අඩු කළ විට දින ගණන ලැබේ.', 'පිළිතුරු: Nov-2026, 29 සහ 22.'],
      success: 'සති අන්ත code 7 යනු සිකුරාදා–සෙනසුරාදා; 1 යනු සෙනසුරාදා–ඉරිදා.',
    },
    errors: {
      title: 'Errors හතරක් නිවැරදි කරන්න',
      steps: [
        '**B8** හි #NAME? පෙන්වයි: වැරදියට ලියූ function එක නිවැරදි කරන්න.',
        '**D3** හි #VALUE! පෙන්වයි: B3 හි text ඇත. B3 හි `980` අංකය type කරන්න.',
        '**D4** හි #DIV/0! පෙන්වයි: එය click කර target එකට ඇති reference එක නිවැරදි කරන්න.',
        '**G2** හි #N/A පෙන්වයි: F2 හි සැඟවුණු හිස්තැනක් ඇත. F2 හි `L03` නැවත type කරන්න, නැත්නම් lookup value එක TRIM තුළට දමන්න.',
      ],
      hints: ['සෑම error එකක්ම click කර formula bar එක කියවන්න.', 'හතරම නිවැරදි කළ විට B8 හි 5,840 සහ G2 හි 1,310 පෙන්වයි.'],
      success: 'සෑම error එකකින්ම වැරදුණේ කුමක්දැයි කියයි. IFERROR වෙත යාමට පෙර එය කියවන්න.',
    },
  },
  msgs: {
    '{0} is still empty.': '{0} තවමත් හිස්ය.',
    '{0} holds a typed value. Type a formula starting with =.': '{0} හි ඇත්තේ type කළ අගයකි. = න් ආරම්භ වන formula එකක් type කරන්න.',
    '{0} should use {1}.': '{0} හි {1} භාවිත කළ යුතුයි.',
    'the function in the step': 'පියවරේ ඇති function එක',
    '{0} shows {1}. Check the formula.': '{0} හි {1} පෙන්වයි. Formula එක පරීක්ෂා කරන්න.',
    '{0} shows “{1}” but should give {2}.': '{0} හි “{1}” පෙන්වයි, නමුත් {2} ලැබිය යුතුයි.',
    '{0} is empty. Fill the formula down to C6.': '{0} හිස්ය. Formula එක C6 දක්වා පහළට පුරවන්න.',
    '{0} has ={1}. It should divide B{2} by $B$7.': '{0} හි ={1} ඇත. එය B{2}, $B$7 න් බෙදිය යුතුයි.',
    '{0} has ={1}. The total reference needs $: press F4 on B7 in C2 and fill down again.':
      '{0} හි ={1} ඇත. Total reference එකට $ අවශ්‍යයි: C2 හි B7 මත F4 ඔබා නැවත පහළට පුරවන්න.',
    'Right formulas! Now format C2:C6 as a percentage.': 'Formulas හරි! දැන් C2:C6 percentage ලෙස format කරන්න.',
    '{0} still shows {1}.': '{0} තවමත් {1} පෙන්වයි.',
    'B3 should hold the number 980.': 'B3 හි 980 අංකය තිබිය යුතුයි.',
    'D4 should divide B4 by C4.': 'D4 මගින් B4, C4 න් බෙදිය යුතුයි.',
    'Fix the cause rather than hiding it with IFERROR.': 'IFERROR මගින් සඟවනවා වෙනුවට හේතුව නිවැරදි කරන්න.',
    'G2 shows “{0}”. It should find L03 and show 1,310.': 'G2 හි “{0}” පෙන්වයි. එය L03 සොයාගෙන 1,310 පෙන්විය යුතුයි.',
  },
};

export default m4;
