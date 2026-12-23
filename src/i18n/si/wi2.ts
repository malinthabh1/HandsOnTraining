import type { ModuleSi } from '../course';

const wi2: ModuleSi = {
  title: 'දිගු documents',
  tagline: 'Sections, page numbers, captions, cross-references සහ lists',
  learn: [
    {
      title: 'Sections සහ breaks',
      body: ['බහුලම භාවිතය: පළල් table එකකට **එක් landscape පිටුවක්**. එයට පෙර Next Page section break එකක් සහ පසුව තවත් එකක් දමා, ඇතුළත click කර, **Layout › Orientation › Landscape**.'],
      table: {
        head: ['Break එක', 'භාවිතය', 'ඇතුළු කිරීම'],
        rows: [
          ['Page break', 'ඊළඟ text එක අලුත් පිටුවක ඇරඹීමට', 'Ctrl + Enter'],
          ['Section: Next Page', 'තමන්ගේම layout හෝ header එකක් ඇති අලුත් පිටුවකට', 'Layout › Breaks › Next Page'],
          ['Section: Continuous', 'පිටුව මැදදී columns වෙනස් කිරීමට', 'Layout › Breaks › Continuous'],
          ['Column break', 'Text එක ඊළඟ column එකට යැවීමට', 'Ctrl + Shift + Enter'],
        ],
      },
      tip: 'මෙහිදී cursor එක landscape section එකක ඇති විට පිටුව landscape වේ. Status bar එක section අංකය පෙන්වයි.',
    },
    {
      title: 'Section අනුව headers සහ page numbers',
      body: [
        '**Header & Footer** විවෘත කිරීමට header එක double-click කරන්න. **Different First Page** cover එකේ header එක සඟවයි.',
        'Section එකකට තමන්ගේම header සහ footer දීමට **Link to Previous** untick කරන්න.',
        '**Page Number › Format Page Numbers**: මුල් පිටු සඳහා i, ii, iii, ඉන්පසු body එකට **Start at 1**.',
      ],
    },
    {
      title: 'Captions සහ cross-references',
      body: [
        '**References › Insert Caption** ඔබ වෙනුවෙන් tables සහ figures වලට අංක යොදයි.',
        '**Cross-reference** › Table › **Only label and number** ඔබේ text එකේ “Table 2” field එකක් ලෙස ලියයි.',
        'මුලින් තවත් table එකක් එක් කර, [[Ctrl + A]] ඉන්පසු [[F9]] ඔබන්න: සෑම අංකයක්ම සහ reference එකක්ම නැවත නිවැරදියි.',
        '**Insert Table of Figures** captions, ඒවායේ පිටු සමඟ ලැයිස්තු කරයි.',
      ],
    },
    {
      title: 'Footnotes, contents සහ document එක තුළ යාම',
      body: [
        '**Insert Footnote** ([[Ctrl + Alt + F]]): අංකය එහි text එක සමඟ ගමන් කරයි. මූලාශ්‍ර ඇති වාර්තා සඳහා **Manage Sources** සහ **Insert Citation** bibliography එක සාදයි.',
        '**Table of Contents › Custom** levels කීයක් පෙන්විය යුතුදැයි සකසයි. යැවීමට පෙර **මුළු table එකම** update කරන්න.',
        'Navigation Pane: කොටස් ගෙන යාමට headings අදින්න. **View › Split** එකම document එකේ කොටස් දෙකක් පෙන්වයි. **Insert › Bookmark** මගින් [[Ctrl + K]] සමඟ link කළ හැකි තැනක් සලකුණු කරයි.',
      ],
      tip: 'Master documents වලින් වළකින්න. හොඳින් styles යෙදූ එක් දිගු file එකක් වඩා විශ්වාසදායකයි.',
    },
  ],
  tasks: {
    sections: {
      title: 'පළල් table එකට වෙනම landscape පිටුවක් දෙන්න',
      steps: [
        '**Daily output** heading එකේ මුල click කරන්න. **Layout › Breaks › Next Page**.',
        'ඒ table එකට පසුව ඇති **Plan for December** heading එකේ click කරන්න. නැවත **Layout › Breaks › Next Page**.',
        'Daily output section එක තුළ click කරන්න. **Layout › Orientation › Landscape**.',
      ],
      hints: ['Cursor එක නිවැරදි තැන ඇති විට status bar එක Section: 2 පෙන්වයි.', 'මුළු වාර්තාවම landscape වුණා නම්, එක් break එකක් අඩුයි. Undo කර එය එක් කරන්න.'],
      success: 'Portrait වාර්තාවක් තුළ එක් landscape පිටුවක්.',
    },
    numbers: {
      title: 'මුල් පිටුවලට i, ii සහ body එකට 1 සිට අංක යොදන්න',
      steps: [
        '**Summary** heading එකේ click කරන්න. **Layout › Breaks › Next Page**: cover එක සහ contents වෙනම section එකක් වේ.',
        'Cover එකේ click කරන්න. **Insert › Page Number › Format Page Numbers**: **i, ii, iii** තෝරන්න.',
        'Summary හි click කරන්න. නැවත Format Page Numbers: **1, 2, 3**, **Start at 1**.',
      ],
      hints: ['ඔබ වෙනස් කරන්නේ කුමන section එකදැයි dialog එකේ මාතෘකාව පෙන්වයි.', 'Footer එකේ දැනටමත් page number field එකක් ඇත, එබැවින් ඔබ වෙනස් කරන්නේ එහි format එක පමණි.'],
      success: 'Contents පිටුව ii වන අතර වාර්තාව 1 වන පිටුවෙන් ඇරඹේ.',
    },
    headers: {
      title: 'Cover එකේ header නැත, body එකේ පරිච්ඡේද නම',
      steps: [
        'Cover එකේ click කර, header එක double-click කරන්න. **Different First Page** tick කරන්න. Header එක වසන්න.',
        'Summary හි click කර header එක double-click කරන්න. **Link to Previous** untick කරන්න.',
        'Header text එක මකා **Quick Parts › StyleRef: Heading 1** ඇතුළු කරන්න.',
      ],
      hints: ['මුලින්ම page number task එක කරන්න: cover එක වෙනම section එකක් විය යුතුයි.', 'Header label එක section අංකය පෙන්වයි, link වී ඇති විට “Same as Previous” ලෙසද පෙන්වයි.'],
      success: 'Header එක ඔබ සිටින පරිච්ඡේදය පෙන්වයි, cover එක පිරිසිදුව පවතී.',
    },
    captions: {
      title: 'විශාල tables දෙකට captions දෙන්න',
      steps: ['**Output by line** යටතේ ඇති table එකේ click කරන්න. **References › Insert Caption**, table එකට ඉහළින් `Output by line` type කරන්න.', '**Daily output** table එකේ click කර `Daily output` caption එක එක් කරන්න.'],
      hints: ['වචන පමණක් type කරන්න. Word ඔබ වෙනුවෙන් “Table 1 –” ලියයි.', 'Label එක Table විය යුතුයි, Figure නොවේ.'],
      success: 'Table 1 සහ Table 2, Word විසින්ම අංක යොදා ඇත.',
    },
    xref: {
      title: 'Table එක අංකයෙන් හඳුන්වන්න',
      steps: ['Output by line යටතේ “The day-by-day figures are in [table].” සොයන්න.', '`[table]` select කරන්න. **References › Cross-reference**: type එක **Table**, **Only label and number**, Daily output caption එක තෝරා **Insert**.'],
      hints: ['වරහන්ද select කරන්න, එවිට ඒවාද ප්‍රතිස්ථාපනය වේ.', 'Ctrl + F මගින් වාක්‍යය ඉක්මනින් සොයාගත හැක.'],
      success: 'වාක්‍යයේ දැන් Table 2 ඇත, එය field එකකි.',
    },
    update: {
      title: 'මුලින් ඇති table එකට caption එකක් දී update කරන්න',
      steps: ['**Summary** යටතේ ඇති කුඩා table එකට caption එකක් නැත. `People by department` එක් කරන්න.', 'වාක්‍යයේ තවමත් Table 2 ඇත, නමුත් table එක දැන් Table 3 යි.', '[[Ctrl + A]], ඉන්පසු [[F9]] ඔබන්න.'],
      hints: ['මුලින්ම captions සහ cross-reference tasks අවසන් කරන්න.', 'References › Update All Fields කරන්නේද Ctrl + A සහ F9 කරන දේමයි.'],
      success: 'සෑම අංකයක්ම සහ reference එකක්ම නැවත නිවැරදියි.',
    },
    lists: {
      title: 'Tables ලැයිස්තුවක් සහ අලුත් contents',
      steps: ['Contents යටින් ඇති හිස් පේළියේ click කරන්න. **References › Insert Table of Figures › List of Tables**.', 'සියල්ල තවත් වරක් update කරන්න: [[Ctrl + A]], [[F9]].'],
      hints: ['හිස් පේළිය ඇත්තේ Summary section එකට මදක් ඉහළින්.', 'Contents සහ lists ද fields වේ, එබැවින් F9 ඒවා update කරයි.'],
      success: 'පාඨකයන්ට මුල් පිටුවෙන්ම ඕනෑම table එකක් සොයාගත හැක.',
    },
    footnote: {
      title: 'Footnote එකකින් වචනයක් පැහැදිලි කරන්න',
      steps: ['Downtime යටතේ **feeder motor** ට පසුව click කරන්න.', '**References › Insert Footnote** කර කෙටි පැහැදිලි කිරීමක් type කරන්න, උදා: `The motor that moves fabric under the needle.`'],
      hints: ['Shortcut එක Ctrl + Alt + F.', 'Footnote අංකය පෙනෙන්නේ cursor එක තිබූ තැනය.'],
      success: 'Text එක කෙටිව පවතී, විස්තරය අවශ්‍ය අයට එය ඇත.',
    },
    quiz: {
      title: 'පරීක්ෂාව: කුමන break එකද, කුමන header එකද',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['පාඩමේ ඇති breaks table එක බලන්න.'],
      success: 'Sections, layout එක පාලනය කරයි; links, headers පාලනය කරයි.',
      quiz: [
        { q: 'පිටුවකින් අඩකට columns දෙකක්, ඉන්පසු නැවත එක් column එකක් අවශ්‍යයි. කුමන break එකද?', options: ['Page break', 'Section break (Continuous)', 'Section break (Next Page)'], why: 'Continuous section break එකක් අලුත් පිටුවක් ආරම්භ නොකර layout එක වෙනස් කරයි.' },
        { q: 'Section 2 හි header එකේ “Same as Previous” පෙන්වයි. එහි වෙනත් header එකක් අවශ්‍යයි. මුලින්ම කුමක්ද?', options: ['Link to Previous off කරන්න', 'Section break එක මකන්න', 'ඒ මත type කරන්න, වෙනස් වන්නේ section 2 පමණි'], why: 'Sections link වී ඇති තාක්, එක් header එකක type කිරීමෙන් අනෙකද වෙනස් වේ.' },
      ],
    },
  },
  msgs: {
    'The Daily output part is missing. Undo or reset the document.': 'Daily output කොටස නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Put a Next Page section break before the Daily output heading.': 'Daily output heading එකට පෙර Next Page section break එකක් දමන්න.',
    'Put a second Next Page section break before Plan for December.': 'Plan for December ට පෙර දෙවන Next Page section break එකක් දමන්න.',
    'The Daily output heading and its table should be in the same section.': 'Daily output heading එක සහ එහි table එක එකම section එකේ තිබිය යුතුයි.',
    'Click in the Daily output section and choose Layout › Orientation › Landscape.': 'Daily output section එක තුළ click කර Layout › Orientation › Landscape තෝරන්න.',
    'Only the Daily output section should be landscape. Set the others back to Portrait.': 'Landscape විය යුත්තේ Daily output section එක පමණි. අනෙක් ඒවා නැවත Portrait කරන්න.',
    'Put a Next Page section break before the Summary heading.': 'Summary heading එකට පෙර Next Page section break එකක් දමන්න.',
    'Click in the cover and set its page number format to i, ii, iii.': 'Cover එකේ click කර එහි page number format එක i, ii, iii ලෙස සකසන්න.',
    'Click in Summary and set its page number format to 1, 2, 3.': 'Summary හි click කර එහි page number format එක 1, 2, 3 ලෙස සකසන්න.',
    'Click in Summary and set the page numbering to Start at 1.': 'Summary හි click කර page numbering එක Start at 1 ලෙස සකසන්න.',
    'Click in the cover, open its header and tick Different First Page.': 'Cover එකේ click කර, එහි header එක විවෘත කර Different First Page tick කරන්න.',
    'Click in Summary, open the header and untick Link to Previous.': 'Summary හි click කර, header එක විවෘත කර Link to Previous untick කරන්න.',
    'Put a StyleRef field in the header of the Summary section (Quick Parts › StyleRef: Heading 1).': 'Summary section එකේ header එකට StyleRef field එකක් දමන්න (Quick Parts › StyleRef: Heading 1).',
    'The first section’s header changed too. Undo, untick Link to Previous first, then edit.': 'පළමු section එකේ header එකද වෙනස් විය. Undo කර, මුලින්ම Link to Previous untick කර, ඉන්පසු edit කරන්න.',
    'A table is missing. Undo or reset the document.': 'Table එකක් නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Add a Table caption to the table under {0}.': '{0} යටතේ ඇති table එකට Table caption එකක් එක් කරන්න.',
    'The caption of the {0} table should say “{1}”.': '{0} table එකේ caption එකේ “{1}” තිබිය යුතුයි.',
    'The sentence about day-by-day figures is missing. Undo or reset the document.': 'Day-by-day figures ගැන වාක්‍යය නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Replace [table] with a cross-reference to the Daily output caption.': '[table] වෙනුවට Daily output caption එකට cross-reference එකක් දමන්න.',
    'The cross-reference points to another table. Delete it and choose the Daily output caption.': 'Cross-reference එක වෙනත් table එකකට යොමු වේ. එය මකා Daily output caption එක තෝරන්න.',
    'Insert the reference as Only label and number.': 'Reference එක Only label and number ලෙස ඇතුළු කරන්න.',
    'Delete the [table] text that is left.': 'ඉතිරිව ඇති [table] text එක මකන්න.',
    'Add a Table caption to the small table under Summary.': 'Summary යටතේ ඇති කුඩා table එකට Table caption එකක් එක් කරන්න.',
    'Insert the cross-reference to Daily output first (the task before this one).': 'මුලින්ම Daily output වෙත cross-reference එක ඇතුළු කරන්න (මෙයට පෙර task එක).',
    'All three tables need a caption.': 'Tables තුනටම caption එකක් අවශ්‍යයි.',
    'Some fields are out of date. Press Ctrl + A, then F9 (or References › Update All Fields).': 'සමහර fields යල් පැන ඇත. Ctrl + A, ඉන්පසු F9 ඔබන්න (හෝ References › Update All Fields).',
    'Insert a list of tables: References › Insert Table of Figures › List of Tables.': 'Tables ලැයිස්තුවක් ඇතුළු කරන්න: References › Insert Table of Figures › List of Tables.',
    'Put the list of tables near the front, under the contents.': 'Tables ලැයිස්තුව මුල් පිටුවල, contents ට යටින් තබන්න.',
    'The list of tables is empty. Add the captions first, then update.': 'Tables ලැයිස්තුව හිස්ය. මුලින්ම captions එක් කර, ඉන්පසු update කරන්න.',
    'The Downtime paragraph is missing. Undo or reset the document.': 'Downtime paragraph එක නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Insert a footnote after “feeder motor” in the Downtime section.': 'Downtime section එකේ “feeder motor” ට පසුව footnote එකක් ඇතුළු කරන්න.',
    'Write a short explanation in the footnote.': 'Footnote එකේ කෙටි පැහැදිලි කිරීමක් ලියන්න.',
  },
};

export default wi2;
