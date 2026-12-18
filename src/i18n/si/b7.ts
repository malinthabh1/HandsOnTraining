import type { ModuleSi } from '../course';
import { DATE_LINE } from '../../course/pbi3';
import { PBI_MSGS } from './pbi-msgs';

const b7: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය: ඔබේ පළමු report එක',
  tagline: 'Checklist එක අනුගමනය කරමින් අමු export එකේ සිට බෙදා ගත් report එකක් දක්වා',
  learn: [
    {
      title: 'Brief එක',
      body: [
        'Line supervisors හට සෑම උදෑසනකම විවෘත කළ හැකි, 2026 නොවැම්බර් සඳහා එක page එකක **Production overview** එකක් production manager හට අවශ්‍යයි.',
        'එයින් පිළිතුරු දිය යුත්තේ: target එකට එරෙහිව අප කොපමණ නිෂ්පාදනය කළාද? අප කොපමණ කාර්යක්ෂම වූවාද? පසුපසින් ඇත්තේ කුමන line එකද?',
        'ඔබ අරඹන්නේ අමු files වලින්: export එක, line සහ style lists සහ downtime sheet එක. තවම කිසිවක් පිරිසිදු කර, model කර හෝ measure කර නැත.',
      ],
      tip: 'සෑම task එකක්ම checklist එකේ එක පේළියකි. සිරවුණොත් Module 2 සිට 6 දක්වා notes භාවිත කරන්න.',
    },
    {
      title: 'ඔබේ පළමු report එක: checklist එකක්',
      table: {
        head: ['', 'පියවර', 'Module'],
        rows: [
          ['1', 'Audience, ප්‍රශ්න සහ ප්‍රධාන අංක එකඟ වී sketch කර ඇත', '1'],
          ['2', 'Data SharePoint හි, Power Query හි පිරිසිදු කර, types සකසා ඇත', '2'],
          ['3', 'Star schema, one-to-many relationships සහ mark කළ date table එකක්', '3'],
          ['4', 'සෑම අංකයකටම measures, format කර, DIVIDE භාවිත කර', '4'],
          ['5', 'Slicers කිහිපයක් සහිත පිරිසිදු page එකක KPIs, trend සහ breakdown', '5'],
          ['6', 'Team workspace එකකට publish කර, refresh schedule කර, app එකක් ලෙස බෙදා ගෙන', '6'],
        ],
      },
    },
    {
      title: 'ප්‍රධාන කරුණු',
      body: ['හදන්න පෙර ප්‍රශ්න සැලසුම් කරන්න.', 'Power Query හි එක් වරක් පිරිසිදු කරන්න, සදහටම refresh කරන්න.', 'Star schema සහ date table එකක්.', 'ඔබ පෙන්වන සෑම අංකයකටම measures.'],
      tip: 'පැරණි “ask a question” box එක වන Q&A, Copilot වෙනුවෙන් 2026 දෙසැම්බරයේ ඉවත් වේ.',
    },
  ],
  tasks: {
    plan: {
      title: '1. සැලසුම් කරන්න',
      steps: ['Notes හි brief එක කියවා, ඉන්පසු ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Audience, ප්‍රශ්න, අංක, data.'],
      success: 'Supervisors, ප්‍රශ්න තුනක්, අංක හතරක්: output, % of target, efficiency, line අනුව.',
      quiz: [
        {
          q: 'Power BI Desktop විවෘත කිරීමට පෙර ඔබ එකඟ වී sketch කරන්නේ කුමක්ද?',
          options: ['වර්ණ සහ theme එක', 'Audience, ප්‍රශ්න සහ ප්‍රධාන අංක', 'Workspace එකේ නම'],
          why: 'හදන්න පෙර ප්‍රශ්න සැලසුම් කරන්න: checklist එකේ ඉතිරිය ඒවායින් පැමිණේ.',
        },
        {
          q: 'ඊළඟ මාසයේ export එකේත් එකම අවුල ඇත: Total row එකක් සහ අමතර columns දෙකක්. ඔබ කරන්නේ කුමක්ද?',
          options: ['නැවත අතින් පිරිසිදු කිරීම', 'කිසිවක් නැත: refresh වන විට Power Query steps නැවත කරයි', 'අලුත් report එකක් ඉල්ලීම'],
          why: 'Power Query හි එක් වරක් පිරිසිදු කරන්න, සදහටම refresh කරන්න.',
        },
      ],
    },
    clean: {
      title: '2. Power Query හි data පිරිසිදු කරන්න',
      steps: [
        '**Transform data**. Sheet1 හි: පළමු row එක headers ලෙස භාවිත කර, එය `Output` ලෙස නම් කර, Shift සහ Remarks ඉවත් කර, Total සහ හිස් rows filter කර, Date, Date ලෙසත් අංක columns Whole number ලෙසත් සකසන්න.',
        '**Downtime** unpivot කර (Line ඉතිරි වේ), columns `Week` සහ `Hours` ලෙස නම් කර, Hours, Decimal number ලෙස සකසන්න.',
        '**Close & Apply**.',
      ],
      hints: ['Types සකසන්න පෙර rows filter කරන්න, නැත්නම් Total row එක Error පෙන්වයි.', 'Line select කර, Unpivot Other Columns.'],
      success: 'Model එකේ පිරිසිදු tables, සහ සෑම refresh එකකදීම එකම steps ක්‍රියාත්මක වේ.',
    },
    model: {
      title: '3. Star schema එක හදන්න',
      steps: [
        'Model view හි **Line[LineID]** සහ **Style[StyleID]**, Output සමඟ සම්බන්ධ කරන්න.',
        `Date table එක සාදා (\`${DATE_LINE}\`), එය date table එකක් ලෙස mark කර **Date[Date]**, **Output[Date]** සමඟ සම්බන්ධ කරන්න.`,
        'සෑම cross-filter direction එකක්ම **Single** ලෙස තබන්න.',
      ],
      hints: ['Date table එක සඳහා Modeling › New table.', 'Model view හි key එක key එක මතට drag කරන්න.'],
      success: 'තරුවක්: මැද Output, වටා Line, Style සහ Date.',
    },
    measures: {
      title: '4. Measures ලියන්න',
      steps: [
        '**Total Output**, **Total Target**, **% of Target** (DIVIDE සමඟ) සහ **Efficiency** (earned minutes, available minutes වලින් බෙදා) සාදන්න.',
        '% of Target සහ Efficiency, decimal place 1 ක් සහිත percentages ලෙස format කරන්න.',
      ],
      hints: ['Efficiency සඳහා earned minutes අවශ්‍යයි: SUMX(Output, Output[Pieces] * RELATED(Style[SAM])).', 'ඔබට Earned Minutes වෙනම measure එකක් ලෙස සාදා නැවත භාවිත කළ හැක.'],
      success: 'Pieces 57,650 ක්, target එකෙන් 99.4%, efficiency 77.9%.',
    },
    page: {
      title: '5. Overview page එක සැලසුම් කරන්න',
      steps: [
        'ඉහළින් **Total Output**, **% of Target** සහ **Efficiency** සඳහා cards.',
        'විශාලතම එක මුලින් sort කළ **Total Output by Line** bar chart එකක්.',
        '**Line** slicer එකක්. අමතරව: title text box එකක් සහ සතිය අනුව Efficiency line chart එකක්.',
      ],
      hints: ['ඊළඟ visual එක තෝරන්න පෙර හිස් canvas එක click කරන්න.', 'Bar chart එකේ More options (…) › Sort axis.'],
      success: 'KPIs, breakdown එක සහ slicer එකක්: supervisors ගේ ප්‍රශ්න තුනටම එක page එකකින් පිළිතුරු.',
    },
    share: {
      title: '6. Publish කර බෙදා ගන්න',
      steps: [
        '.pbix එක **SharePoint** එකට save කර, ඉන්පසු **Production Reports** වෙත **Publish** කරන්න.',
        'Service එකේ: credentials සකසා, failure notifications සමඟ දිනකට refreshes දෙකක් schedule කරන්න.',
        '**Line supervisors** සඳහා app එකක් සාදන්න.',
      ],
      hints: ['Semantic model එකේ … › Settings හි credentials සහ refresh ඇත.', 'Publish to web නොවේ.'],
      success: 'ඔබේ පළමු report එක සජීවීයි: සෑම උදෑසනකම නැවුම්, සෑම supervisor කෙනෙකුටම එක link එකක්.',
    },
  },
  msgs: PBI_MSGS,
};

export default b7;
