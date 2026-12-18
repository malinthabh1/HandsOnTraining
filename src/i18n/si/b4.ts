import type { ModuleSi } from '../course';
import { PBI_MSGS } from './pbi-msgs';

const b4: ModuleSi = {
  title: 'DAX මූලික කරුණු',
  tagline: 'Measures, CALCULATE සහ time intelligence',
  learn: [
    {
      title: 'Measures ද calculated columns ද?',
      table: {
        head: ['Measure', 'Calculated column'],
        rows: [
          ['බොහෝ දේ සඳහා භාවිත කරන්න', 'Row එකෙන් row එකට අවශ්‍ය විට පමණක්'],
          ['Visual එකකට අවශ්‍ය විට ගණනය වේ', 'Refresh වන විට row එකකට එක් වරක් ගණනය වේ'],
          ['Slicers සහ filters වලට ප්‍රතිචාර දක්වයි', 'Model එකේ ගබඩා වේ: එය විශාල කරයි'],
          ['Totals, අනුපාත, %, efficiency', 'Slice හෝ group කිරීමට, උදා: band එකක්'],
        ],
      },
      body: ['`Total Output = SUM(Output[Pieces])` යනු measure එකකි. බොහෝ විට column එකක් Power Query හි සෑදීම වඩා හොඳයි.'],
    },
    {
      title: 'ඔබේ පළමු measures',
      body: [
        '**Home › New measure**, formula bar එකේ `Name = formula` type කර [[Enter]] ඔබන්න.',
        '`Total Output = SUM(Output[Pieces])`, `Total Target = SUM(Output[Target])`',
        '`% of Target = DIVIDE([Total Output], [Total Target])`: **/ නොව DIVIDE**. Measures වලට අනෙක් measures නැවත භාවිත කළ හැක.',
        '`Earned Minutes = SUMX(Output, Output[Pieces] * RELATED(Style[SAM]))`: **SUMX row එකෙන් row එකට යයි**: pieces × style එකේ SAM, ඉන්පසු ඒවා එකතු කරයි. RELATED මගින් relationship එක හරහා SAM ලබා ගනී.',
        '`Efficiency = DIVIDE([Earned Minutes], SUM(Output[Available min]))`',
        '**Measure tools › Format**: whole number, percentage, decimals. එක් වරක් format කරන්න; සෑම visual එකකම එය එලෙසම පෙන්වයි.',
      ],
    },
    {
      title: 'CALCULATE: filter එක වෙනස් කරන්න',
      body: [
        'Visual එකක ඇති සෑම අංකයක්ම ගණනය වන්නේ filters යටතේය: මේ line එක, මේ සතිය, slicer එක. එය **filter context** යයි.',
        '**CALCULATE** මගින් එක measure එකක් සඳහා filters වෙනස් කරයි: `L02 Output = CALCULATE([Total Output], Line[Line] = "L02")` සැමවිටම L02 පෙන්වයි.',
        '**ALL** මගින් filter එකක් ඉවත් කරයි: `% of Plant Output = DIVIDE([Total Output], CALCULATE([Total Output], ALL(Line)))` මගින් සෑම line එකක්ම කම්හලේ මුළු එකතුවෙන් බෙදයි, එබැවින් සෑම line එකක්ම එහි කොටස පෙන්වයි.',
      ],
      table: {
        head: ['Line', 'L01', 'L02', 'L03', 'L04', 'L05'],
        rows: [['% of Plant Output', '21.1%', '17.3%', '22.2%', '20.2%', '19.3%']],
      },
    },
    {
      title: 'Time intelligence',
      body: [
        "`Output MTD = TOTALMTD([Total Output], 'Date'[Date])`",
        "`Output YTD = TOTALYTD([Total Output], 'Date'[Date])`",
        "`Output LY = CALCULATE([Total Output], SAMEPERIODLASTYEAR('Date'[Date]))`",
        "ඒවාට mark කළ date table එක අවශ්‍යයි, සහ සැමවිටම `'Date'[Date]`, කිසිදා fact table එකේ date එක නොවේ. පළමු වරට එක අංකයක් Excel සමඟ අතින් පරීක්ෂා කරන්න.",
      ],
    },
  ],
  tasks: {
    total: {
      title: 'Total Output සහ Total Target',
      steps: [
        'Data pane එකේ **Output** table එක select කර, ඉන්පසු **Home › New measure**.',
        '`Total Output = SUM(Output[Pieces])` type කර [[Enter]] ඔබන්න.',
        'තවත් එකක් එක් කරන්න: `Total Target = SUM(Output[Target])`.',
      ],
      hints: ['අලුත් measure එක select කළ table එකට යයි: calculator icon එකකින් එය සලකුණු වේ.', '= ට පෙර ඇති text එක measure එකේ නමයි.'],
      success: 'Pieces 57,650 ක්, target එක 58,000 ට එරෙහිව.',
    },
    pct: {
      title: 'DIVIDE සමඟ % of Target',
      steps: ['New measure: `% of Target = DIVIDE([Total Output], [Total Target])`.', '**Measure tools** හි **Format**, **Percentage** ලෙසත් **Decimal places** 1 ලෙසත් සකසන්න.'],
      hints: ['Measures square brackets තුළ: [Total Output].', 'Data pane එකේ measure එක select කළ විට Measure tools දිස් වේ.'],
      success: 'මාසය සඳහා target එකෙන් 99.4%.',
    },
    earned: {
      title: 'SUMX සහ RELATED සමඟ Earned Minutes',
      steps: ['New measure: `Earned Minutes = SUMX(Output, Output[Pieces] * RELATED(Style[SAM]))`.'],
      hints: ['RELATED ක්‍රියා කරන්නේ Style, Output සමඟ සම්බන්ධ නම් පමණි: Module 3 හි එය කළා.', 'SUMX සෑම row එකකම ගුණ කර, ඉන්පසු ප්‍රතිඵල එකතු කරයි.'],
      success: 'සෑම row එකකම pieces × එහි style එකේ SAM, එකතු කර ඇත.',
    },
    eff: {
      title: 'Efficiency',
      steps: ['New measure: `Efficiency = DIVIDE([Earned Minutes], SUM(Output[Available min]))`.', 'එය decimal place 1 ක් සහිත **Percentage** ලෙස format කරන්න.'],
      hints: ['Available min නමේ හිස්තැනක් ඇත: square brackets එය බලා ගනී.'],
      success: 'මාසය සඳහා 77.9% efficiency.',
    },
    share: {
      title: 'CALCULATE සහ ALL සමඟ % of Plant Output',
      steps: [
        'New measure: `% of Plant Output = DIVIDE([Total Output], CALCULATE([Total Output], ALL(Line)))`.',
        'එය decimal place 1 ක් සහිත **Percentage** ලෙස format කරන්න.',
        'අමතරව: Line සමඟ table visual එකක එය පරීක්ෂා කරන්න: L02 හි 17.3% පෙන්විය යුතුයි.',
      ],
      hints: ['ALL(Line) මගින් line එකේ filter එක ඉවත් කරයි, එබැවින් භාගයේ පහළ කොටස මුළු කම්හලයි.', 'මුළු මාසයටම එය 100% පෙන්වයි.'],
      success: 'කම්හලෙන් සෑම line එකකම කොටස: L03 22.2%, L02 17.3%.',
    },
    ytd: {
      title: 'TOTALYTD සමඟ Output YTD',
      steps: [
        "New measure: `Output YTD = TOTALYTD([Total Output], 'Date'[Date])`.",
        'අමතරව: Date[Month] සමඟ table එකක එය උත්සාහ කරන්න. Card එකක එය (Blank) පෙන්වයි: filter එකක් නැති විට අවසන් දිනය 2027 දෙසැ 31 වන අතර 2027 දී තවම කිසිවක් නිෂ්පාදනය කර නැත.',
      ],
      hints: ['Date table එකේ date column එක භාවිත කරන්න, Date යනු function නමක්ද වන නිසා quotes තුළ.', 'Time intelligence ක්‍රියා කරන්නේ filter එකේ අවසන් දිනයේ සිටය: සැමවිටම එය මාසය හෝ දිනය අනුව බලන්න.'],
      success: 'වර්ෂය ආරම්භයේ සිට, සෑම මට්ටමකම: සතිය අනුව එය ජනවාරි 1 සිට සියල්ල එකතු කරයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: measures සහ columns',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['ඔබ පෙන්වන අංක measures ය. ඔබ slice කරන දේ columns ය.'],
      success: 'සෑම අංකයකටම measures, format කර, DIVIDE භාවිත කර.',
      quiz: [
        {
          q: 'ඔබට line අනුව, සතිය අනුව සහ මුළු මාසයටම efficiency අවශ්‍යයි. Measure ද calculated column ද?',
          options: ['Measure', 'Calculated column'],
          why: 'Measure එකක් visual එක සහ filters පෙන්වන ඕනෑම දෙයකට ගණනය වේ, එබැවින් එය සෑම මට්ටමකම නිවැරදියි.',
        },
        {
          q: 'ඔබට සති “Early” සහ “Late” ලෙස group කර එය slicer එකක් ලෙස භාවිත කිරීමට අවශ්‍යයි. Measure ද calculated column ද?',
          options: ['Measure', 'Calculated column'],
          why: 'ඔබ slice හෝ group කරන දෙයක් column එකකි: row එකෙන් row එකට ගණනය කර ගබඩා කරයි. බොහෝ විට Power Query හටද එය කළ හැක.',
        },
        {
          q: '[Total Output] / [Total Target] වෙනුවට DIVIDE([Total Output], [Total Target]) ඇයි?',
          options: ['DIVIDE type කිරීමට ඉක්මන්', 'Target එක බිංදුව වන විට DIVIDE මගින් error එකක් වෙනුවට blank ලබා දෙයි', 'DAX හි / ලකුණ ක්‍රියා නොකරයි'],
          why: 'Target එකක් නැති line එකක් / සමඟ error එකක් පෙන්වයි. DIVIDE blank එකක් පෙන්වයි.',
        },
      ],
    },
  },
  msgs: PBI_MSGS,
};

export default b4;
