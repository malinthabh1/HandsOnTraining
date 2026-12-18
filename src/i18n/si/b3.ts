import type { ModuleSi } from '../course';
import { MONTH_NO_DAX } from '../../course/pbiData';
import { DATE_LINE } from '../../course/pbi3';
import { PBI_MSGS } from './pbi-msgs';

const b3: ModuleSi = {
  title: 'Data model එක',
  tagline: 'Fact සහ dimension tables, relationships සහ නිසි date table එකක්',
  learn: [
    {
      title: 'Fact සහ dimension tables',
      body: [
        'හොඳ model එකක හැඩය **තරුවක්** වැනිය. මැද **fact table** එකක්: සිදු වූ දේ, සිදුවීමකට එක row එක බැගින්, එකතු කළ යුතු අංක සමඟ. මෙහි: **Output**, line, style සහ දිනයකට එක row එක බැගින්.',
        'වටා **dimension tables**: කවුද, මොකක්ද, කවදාද, කොහේද. Line, style, දිනයකට එක row එක බැගින්, ඔබ filter සහ group කරන විස්තර සමඟ: **Line**, **Style**, **Date**.',
      ],
    },
    {
      title: 'Relationships',
      body: [
        '**Model view** විවෘත කරන්න (වම් පැත්තේ තුන්වන icon එක). Key එකක් ගැළපෙන key එක මතට drag කරන්න: `Line[LineID]`, `Output[LineID]` මතට.',
        '**Cardinality** පරීක්ෂා කරන්න: one-to-many (1 → *), එක line එකක්, output rows බොහොමයක්.',
        '**Cross-filter direction එක Single** ලෙස තබන්න: filters ගලා යන්නේ dimension සිට fact දක්වාය. අවශ්‍ය නොවේ නම් **Both** වළක්වන්න.',
      ],
      tip: 'සෑම line එකකටම අංක එක සමාන ලෙස පෙනේ නම්, සාමාන්‍යයෙන් relationship එකක් නැත හෝ වැරදි දිශාවට යොමු වී ඇත.',
    },
    {
      title: 'නිසි date table එකක්',
      body: [
        '`Date = ADDCOLUMNS(CALENDAR(DATE(2026,1,1), DATE(2027,12,31)), "Month", FORMAT([Date], "MMM yyyy"), "Week", WEEKNUM([Date], 2))`',
        'නිෂ්පාදනයක් නැති දිනවලත් සෑම දිනයක්ම ඇත. මාස නිවැරදිව sort සහ group වේ. Time intelligence (YTD, පසුගිය වසර) සඳහා එය අවශ්‍යයි. එක date filter එකක් සෑම fact table එකකම ක්‍රියා කරයි.',
        '1. **Modeling › New table**, formula එක paste කරන්න. 2. **Table tools › Mark as date table**. 3. `Date[Date]`, `Output[Date]` සමඟ one-to-many ලෙස සම්බන්ධ කරන්න.',
      ],
    },
    {
      title: 'මාස පිළිවෙළට sort කරන්න',
      body: [
        'Text මාස අකාරාදී පිළිවෙළට sort වේ: Apr, Aug, Dec… අංක column එකක් එක් කර **Column tools › Sort by column** භාවිත කරන්න.',
        `\`Month No = ${MONTH_NO_DAX}\` මගින් Nov 2026 සඳහා 202611 ලබා දෙයි.`,
      ],
    },
  ],
  tasks: {
    model: {
      title: 'Model view විවෘත කරන්න',
      steps: ['වම් පැත්තේ **Model view** icon එක click කරන්න (තුන්වැන්න).', 'Tables හතර සොයා ගන්න. මේ වන විට සම්බන්ධ කර ඇත්තේ Line සහ Downtime පමණි.'],
      hints: ['Tables අතර ඇති රේඛා relationships වේ. 1 සහ * මගින් one සහ many පැති පෙන්වයි.'],
      success: 'Model view සෑම table එකක්ම සහ relationship එකක්ම පෙන්වයි.',
    },
    line: {
      title: 'Line, Output සමඟ සම්බන්ධ කරන්න',
      steps: ['Model view හි **Line** table එකේ **LineID**, **Output** table එකේ **LineID** මතට drag කරන්න.', 'රේඛාව පරීක්ෂා කරන්න: Line අසල **1**, Output අසල *****.'],
      hints: ['Table header එක නොව column නම drag කරන්න.', 'වැරදි relationship එකක් මකන්න: එය click කර Delete ඔබන්න.'],
      success: 'එක line එකක්, output rows බොහොමයක්. Line මත ඇති slicer එකක් දැන් Output filter කරයි.',
    },
    style: {
      title: 'Style, Output සමඟ සම්බන්ධ කරන්න',
      steps: ['**Style** හි **StyleID**, **Output** හි **StyleID** මතට drag කරන්න.'],
      hints: ['StyleID columns දෙකම Whole numbers වන නිසා ඒවා සම්බන්ධ කළ හැක.'],
      success: 'Earned minutes සඳහා සෑම row එකකම SAM අවශ්‍යයි: මෙම relationship එක DAX හට එය ලබා ගැනීමට ඉඩ දෙයි.',
    },
    single: {
      title: 'Line–Downtime දිශාව නිවැරදි කරන්න',
      steps: ['**Line** සහ **Downtime** අතර රේඛාව double-click කරන්න.', '**Cross-filter direction**, **Single** ලෙස සකසා **OK** click කරන්න.'],
      hints: ['⇄ ඊතල යනු Both ය. තනි ඊතලයක් යනු Single ය.'],
      success: 'දැන් filters එක් දිශාවකට, dimension සිට fact දක්වා ගලා යයි. Both මගින් අමුතු ප්‍රතිඵල ලබා දී model එක මන්දගාමී කළ හැක.',
    },
    date: {
      title: 'Date table එක සාදන්න',
      steps: ['**Modeling › New table** click කරන්න.', `Formula bar එකේ \`${DATE_LINE}\` type කර [[Enter]] ඔබන්න.`, 'Date table එක Data pane එකේ දිස් වේ.'],
      hints: ['Commas සහ quotes සමඟ formula එක හරියටම පිටපත් කරන්න.', 'Formula bar එකට යටින් ඇති error එකක් වැරැද්ද කුමක්දැයි කියයි. Esc මගින් අවලංගු කරයි.'],
      success: '2026 සහ 2027 හි දිනයකට එක row එක බැගින්, Month සහ Week columns සමඟ.',
    },
    mark: {
      title: 'එය date table එකක් ලෙස mark කරන්න',
      steps: ['Data pane එකේ (හෝ Model view හි) **Date** table එක select කරන්න.', '**Table tools › Mark as date table** click කර, **Date** column එක තෝරා **Save** කරන්න.'],
      hints: ['Table view හෝ Model view හි table එකක් select කළ විට Table tools දිස් වේ.'],
      success: 'Date යනු දින දර්ශනය බව Power BI දැන් දනී: time intelligence ක්‍රියා කරයි.',
    },
    reldate: {
      title: 'Date, Output සමඟ සම්බන්ධ කරන්න',
      steps: ['Model view හි **Date** table එකේ **Date**, **Output** හි **Date** මතට drag කරන්න.'],
      hints: ['Date[Date] යනු one පැත්තයි: date table එකේ සෑම දිනයක්ම එක් වරක් පමණක් ඇත.'],
      success: 'Date මත ඇති සෑම filter එකක්ම (මාසය, සතිය) දැන් Output filter කරයි.',
    },
    sort: {
      title: 'මාස පිළිවෙළට sort කරන්න',
      steps: [
        '**Date** table එක select කර, ඉන්පසු **Table tools › New column**.',
        `\`Month No = ${MONTH_NO_DAX}\` type කර [[Enter]] ඔබන්න.`,
        'Data pane එකේ **Month** column එක click කර, ඉන්පසු **Column tools › Sort by column › Month No**.',
      ],
      hints: ['New column මගින් column එක select කළ table එකට එක් කරයි: මුලින්ම Date select කරන්න.', 'Sort by column සඳහා එක් Month එකකට හරියටම එක Month No එකක් අවශ්‍යයි: මෙහි එසේ ඇත.'],
      success: 'දැන් සෑම visual එකකම සහ slicer එකකම මාස Jan, Feb, Mar… ලෙස sort වේ.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: star schema',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Facts යනු අංක සහිත සිදුවීම්ය; dimensions ඒවා විස්තර කරයි.'],
      success: 'Star schema, one-to-many relationships සහ mark කළ date table එකක්.',
      quiz: [
        {
          q: 'මෙම model එකේ fact table එක කුමක්ද?',
          options: ['Line', 'Output', 'Style'],
          why: 'Output හි line, style සහ දිනයකට එක row එක බැගින්, එකතු කළ යුතු අංක සමඟ ඇත: pieces, target, available minutes.',
        },
        {
          q: 'Bar chart එකක සෑම line එකකටම එකම output පෙන්වයි. වඩාත් ඉඩ ඇති හේතුව කුමක්ද?',
          options: ['නැති හෝ වැරදි relationship එකක්', 'වැරදි theme එක', 'Pages ඕනෑවට වඩා'],
          why: 'Line, Output filter නොකරන්නේ නම්, සෑම bar එකකටම මුළු එකතුව ලැබේ. Model view හි relationships පරීක්ෂා කරන්න.',
        },
        {
          q: 'සෑම row එකකම සියල්ල නැවත නැවත ඇති එක දැවැන්ත flat table එකක් වළක්වන්නේ ඇයි?',
          options: ['Power BI හට එය load කළ නොහැක', 'එය මන්දගාමී සහ වැඩ කිරීමට අපහසුයි', 'එයට measures තිබිය නොහැක'],
          why: 'Star schema එකක් (dimension tables වටා ඇති fact table එකක්) කුඩා, වේගවත් සහ filter කිරීමට පහසුයි.',
        },
      ],
    },
  },
  msgs: PBI_MSGS,
};

export default b3;
