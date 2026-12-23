import type { ModuleSi } from '../course';

const wi6: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය',
  tagline: 'දළ වාර්තාවක් වෘත්තීය document එකක් කරන්න',
  learn: [
    {
      title: 'කාර්යය',
      body: ['පුහුණු document එක මාසික නිෂ්පාදන වාර්තාවයි. Text එක අවසන්, නමුත් ඉතිරි සියල්ල දළයි: අංක නැත, captions නැත, එක් පිටු layout එකක් සහ අතින් type කළ footer එකක්.', 'මුළු පාඨමාලාවම භාවිත කර එය කළමනාකාරිත්වයට සූදානම් කරන්න. සෑම task එකක්ම එක් කොටසක් පරීක්ෂා කරයි.'],
    },
    {
      title: 'පිරික්සුම් ලැයිස්තුව',
      table: {
        head: ['පියවර', 'පාඩම'],
        rows: [
          ['ඔබේම style එකක්, අංක යෙදූ headings, සමාගමේ theme එක', 'පාඩම 1'],
          ['පිරිසිදු cover එකක්, මුලින් i සහ ii, ඉන්පසු 1, 2, 3', 'පාඩම 2'],
          ['පළල් table එකට එක් landscape section එකක්', 'පාඩම 2'],
          ['Captions සහ cross-references', 'පාඩම 2'],
          ['Footer එකේ fields, sign-off form එකක්', 'පාඩම 3'],
          ['Compare, inspect සහ bookmarks සහිත PDF එකක්', 'පාඩම 5'],
        ],
      },
      tip: 'Headers සහ page numbers වෙනස් කිරීමට පෙර section breaks එක් කරන්න. Mail merge පුහුණුව සඳහා පාඩම 4 නැවත සකසා ලිපි යළි merge කරන්න.',
    },
  ],
  tasks: {
    styles: {
      title: 'Styles, අංක සහ theme',
      steps: ['“Note:” paragraphs සඳහා අලුත් style එකක් සාදා තුනටම යොදන්න.', 'Multilevel list එකකින් headings වලට අංක යොදන්න.', '**Company** theme එක යොදන්න.'],
      hints: ['ඕනෑම නමක් සහ පෙනුමක් තෝරන්න.', 'එය එක් වරක් යොදා, ඉන්පසු F4 භාවිත කරන්න.'],
      success: 'මුළු පෙනුමම දැන් styles තුළ ඇත.',
    },
    front: {
      title: 'Cover, මුල් පිටු සහ page numbers',
      steps: ['**Summary** heading එකෙන් අලුත් section එකක් අරඹන්න.', 'මුල් section එක: page numbers i, ii, iii සහ **Different First Page**.', 'Body: page numbers 1, 2, 3, 1 සිට.'],
      hints: ['Cursor එක Summary හි තබා Layout › Breaks › Next Page.', 'Different First Page ඇත්තේ Header & Footer tab එකේය.'],
      success: 'පිරිසිදු cover එකක්, වාර්තාව 1 වන පිටුවෙන් ඇරඹේ.',
    },
    landscape: {
      title: 'පළල් table එකට landscape පිටුවක්',
      steps: ['**Daily output** සහ එහි table එකට වෙනම section එකක් දෙන්න.', 'ඒ section එක පමණක් landscape කරන්න.', 'එහි header row එක සෑම පිටුවකම නැවත පෙන්වන්න.'],
      hints: ['Daily output ට පෙර break එකක් සහ Plan for December ට පෙර තවත් එකක් අවශ්‍යයි.', 'Repeat Header Rows ඇත්තේ Table Layout tab එකේය.'],
      success: 'පළල් table එක ගැළපේ, ඉතිරිය portrait ලෙසම පවතී.',
    },
    captions: {
      title: 'Captions, reference එකක් සහ list එකක්',
      steps: ['Tables තුනටම Table caption එකක් එක් කරන්න.', '`[table]` වෙනුවට Daily output caption එකට cross-reference එකක් දමන්න.', 'මුල් පිටුවල **List of Tables** එකක් ඇතුළු කර, සෑම field එකක්ම update කරන්න.'],
      hints: ['Tables තුන ඇත්තේ Summary, Output by line සහ Daily output යටතේය.', 'අවසාන පියවර ලෙස Ctrl + A, ඉන්පසු F9.'],
      success: 'වාර්තාවේ සෑම අංකයක්ම තමන්ව බලා ගනී.',
    },
    footer: {
      title: 'Footer එකේ fields',
      steps: ['Footer එකේ අතින් type කළ file නමක් සහ දිනයක් ඇත. ඒවා මකන්න.', 'ඒ වෙනුවට **FileName** සහ **Date** fields ඇතුළු කරන්න. Page number එක තබන්න.'],
      hints: ['Footer එක double-click කර, Quick Parts භාවිත කරන්න.', 'Sections link වී ඇති තාක්, එක් වෙනසක් සියල්ලටම ප්‍රමාණවත්.'],
      success: 'Footer එකේ කිසිවක් නැවත type කිරීම අවශ්‍ය නැත.',
    },
    form: {
      title: 'Sign-off form එකක්',
      steps: ['**Name:** ට පසුව Plain Text control එකක් එක් කරන්න.', '**Date:** ට පසුව Date Picker එකක් එක් කරන්න.', '**Approved:** ට පසුව Check Box එකක් එක් කරන්න.'],
      hints: ['පේළි තුන ඇත්තේ වාර්තාවේ අවසානයේය.', 'සියලු controls ඇත්තේ Developer tab එකේය.'],
      success: 'කළමනාකරු click කර පුරවයි, වෙන කිසිවක් වෙනස් නොකරයි.',
    },
    compare: {
      title: 'සැලැස්ම එහි පළමු version එක සමඟ සසඳන්න',
      steps: ['**Review › Compare**: December plan හි පළමු version එක, අවසාන version එක සමඟ.', 'ප්‍රශ්නයට පිළිතුරු දෙන්න.'],
      hints: ['Original යනු පැරණි file එකයි.'],
      success: 'කළමනාකාරිත්වය අනුමත කළ දේ ඔබ හරියටම දනී.',
      quiz: [{ q: 'අවසාන version එකේ Line 2 ගැන වෙනස් වූයේ කුමක්ද?', options: ['එහි target එක 11,000 සිට 10,500 විය', 'එය වෙනත් ගොඩනැගිල්ලකට ගෙන ගියා', 'එහි target එක 10,500 සිට 11,000 විය'], why: 'Compare, 11,000 කපා හැර 10,500 underline කර පෙන්වයි.' }],
    },
    finish: {
      title: 'Inspect කර publish කරන්න',
      steps: ['**File › Inspect Document** කර එයට හමුවන දේ ඉවත් කරන්න.', '**Sensitivity: Internal** label එක එක් කරන්න.', 'Headings වලින් bookmarks සහිත PDF එකක් සාදන්න.'],
      hints: ['Label එක ඇත්තේ File පිටුවේ Info කොටසේය.'],
      success: 'යැවීමට සූදානම් වෘත්තීය වාර්තාවක්. නියමයි!',
    },
  },
  msgs: {
    'Make your own style and apply it to the “Note:” paragraphs ({0} left).': 'ඔබේම style එකක් සාදා “Note:” paragraphs වලට යොදන්න ({0} ක් ඉතිරියි).',
    'Number the headings with Home › Multilevel List.': 'Home › Multilevel List මගින් headings වලට අංක යොදන්න.',
    'Apply the Company theme on the Design tab.': 'Design tab එකේ Company theme එක යොදන්න.',
    'Put a Next Page section break before the Summary heading.': 'Summary heading එකට පෙර Next Page section break එකක් දමන්න.',
    'Number the front section i, ii, iii.': 'මුල් section එකට i, ii, iii ලෙස අංක යොදන්න.',
    'Tick Different First Page in the front section, so the cover has no header.': 'Cover එකේ header එකක් නොපෙනෙන සේ මුල් section එකේ Different First Page tick කරන්න.',
    'Number the body 1, 2, 3 and start it at 1.': 'Body එකට 1, 2, 3 ලෙස අංක යොදා 1 සිට අරඹන්න.',
    'The Daily output part is missing. Undo or reset the document.': 'Daily output කොටස නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Put Next Page section breaks before Daily output and before Plan for December.': 'Daily output ට පෙර සහ Plan for December ට පෙර Next Page section breaks දමන්න.',
    'Turn the Daily output section to landscape.': 'Daily output section එක landscape කරන්න.',
    'Only the Daily output section should be landscape.': 'Landscape විය යුත්තේ Daily output section එක පමණි.',
    'Turn on Repeat Header Rows for the Daily output table.': 'Daily output table එකට Repeat Header Rows on කරන්න.',
    'Add a Table caption to the table under {0}.': '{0} යටතේ ඇති table එකට Table caption එකක් එක් කරන්න.',
    'Replace [table] with a cross-reference to the Daily output caption.': '[table] වෙනුවට Daily output caption එකට cross-reference එකක් දමන්න.',
    'Delete the [table] text that is left.': 'ඉතිරිව ඇති [table] text එක මකන්න.',
    'Insert a List of Tables on the front pages.': 'මුල් පිටුවල List of Tables එකක් ඇතුළු කරන්න.',
    'All three tables need a caption.': 'Tables තුනටම caption එකක් අවශ්‍යයි.',
    'Some fields are out of date. Press Ctrl + A, then F9 (or References › Update All Fields).': 'සමහර fields යල් පැන ඇත. Ctrl + A, ඉන්පසු F9 ඔබන්න (හෝ References › Update All Fields).',
    'Put the {0} field in the footer of the report pages.': 'වාර්තාවේ පිටුවල footer එකට {0} field එක දමන්න.',
    'Delete the typed file name and date from the footer.': 'අතින් type කළ file නම සහ දිනය footer එකෙන් මකන්න.',
    'A line of the sign-off form is missing. Undo or reset the document.': 'Sign-off form එකේ පේළියක් නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Add a {0} control after “{1}”.': '“{1}” ට පසුව {0} control එකක් එක් කරන්න.',
    'Compare the first version (original) with the final version (revised).': 'පළමු version එක (original), අවසාන version එක (revised) සමඟ සසඳන්න.',
    'Run Inspect Document and remove the comments and the personal information.': 'Inspect Document කර comments සහ පුද්ගලික තොරතුරු ඉවත් කරන්න.',
    'Add the sensitivity label Internal on the File page.': 'File පිටුවේ Internal sensitivity label එක එක් කරන්න.',
    'Make a PDF with “Create bookmarks using: Headings” ticked.': '“Create bookmarks using: Headings” tick කර PDF එකක් සාදන්න.',
    'A cross-reference is broken. Fix it and make the PDF again.': 'Cross-reference එකක් කැඩී ඇත. එය හදා PDF එක නැවත සාදන්න.',
  },
};

export default wi6;
