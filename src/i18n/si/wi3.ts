import type { ModuleSi } from '../course';

const wi3: ModuleSi = {
  title: 'Tables, graphics සහ fields',
  tagline: 'හොඳින් හැසිරෙන tables, තැනින් නොසෙල්වෙන පින්තූර, fields සහ form එකක්',
  learn: [
    {
      title: 'හොඳින් හැසිරෙන tables',
      body: [
        '**Insert › Table › Convert Text to Table** tab වලින් වෙන් කළ පේළි table එකක් බවට හරවයි.',
        '**Table Layout › Sort** rows පිළිවෙළට සකසයි. **Formula** `=SUM(ABOVE)` column එකක් එකතු කරයි; එය [[F9]] මගින් update කරන්න.',
        'දිගු tables: **Repeat Header Rows** tick කර, **Allow row to break across pages** untick කරන්න. **AutoFit to Window** පිටුවේ පළල පුරවයි.',
      ],
      tip: 'සැබෑ ගණනය කිරීම් සඳහා Excel භාවිත කර, table එක paste හෝ link කරන්න.',
    },
    {
      title: 'තැබූ තැනම පවතින පින්තූර',
      body: [
        'ආරක්ෂිතම තේරීම **In Line with Text** ය. Captions ඇති පළල් figures සඳහා **Top and Bottom** සුදුසුයි.',
        'Floating පින්තූරයකට **anchor** එකක් ඇත: එය ඒ paragraph එක සමඟ ගමන් කරයි. **Position** එය margin එකට සාපේක්ෂව තබයි, **Lock anchor** එය තම paragraph එකට බැඳ තබයි.',
        '**Selection Pane** ([[Alt + F10]]) එක මත එක ඇති objects තෝරයි, සඟවයි සහ පිළිවෙළ වෙනස් කරයි.',
      ],
    },
    {
      title: 'Fields සහ Quick Parts',
      body: ['Field එකක් යනු text එක තුළ ඇති කුඩා formula එකකි. **Insert › Quick Parts** මගින් එකක් ඇතුළු කරන්න. දිනයක්, file නමක් හෝ page number එකක් header එකක කිසිදා අතින් type නොකරන්න.'],
      table: {
        head: ['Field code එක', 'පෙන්වන දේ'],
        rows: [
          ['{ DATE \\@ "d MMMM yyyy" }', 'අද දිනය'],
          ['{ FILENAME }', 'File නම'],
          ['{ PAGE } of { NUMPAGES }', 'Page 3 of 12'],
          ['{ STYLEREF "Heading 1" }', 'දැන් සිටින පරිච්ඡේදය'],
        ],
      },
      keys: ['සියලු field codes පෙන්වයි හෝ සඟවයි', 'Select කළ fields update කරයි', 'ඔබ දැන් type කළ නම ඇති Quick Part එක ඇතුළු කරයි'],
    },
    {
      title: 'පිරවිය හැකි forms',
      body: [
        '**Developer** tab එකේ content controls ඇත: Plain Text, Drop-Down List, Date Picker, Check Box. Word හි මේ tab එක **File › Options › Customize Ribbon** මගින් on කරන්න.',
        '**Properties** control එකකට එහි මාතෘකාව, තේරීම් සහ උපදෙස් text එක දෙයි.',
        '**Restrict Editing › Filling in forms › Start Enforcing** මගින් controls පමණක් පිරවිය හැකි වේ, වෙන කිසිවක් වෙනස් කළ නොහැක.',
      ],
      tip: 'බොහෝ දෙනෙකුගෙන් පිළිතුරු එකතු කිරීමට Microsoft Forms භාවිත කරන්න. Word forms සුදුසු වන්නේ print කරන හෝ අත්සන් කරන ලේඛන සඳහාය.',
    },
  ],
  tasks: {
    convert: {
      title: 'Text, table එකක් කරන්න',
      steps: ['**Reasons for lost time** යටතේ `Reason` සිට `Quality check` දක්වා පේළි හය select කරන්න.', '**Insert › Table › Convert Text to Table**.'],
      hints: ['“Reason” මුල සිට “Quality check” පේළියේ අග දක්වා අදින්න.', 'Columns වෙන් කර ඇත්තේ tabs මගිනි. පේළි අවසන් වන තැන බැලීමට ¶ පෙන්වන්න.'],
      success: 'Columns තුනක් සහ rows හයක්, නැවත type කිරීමකින් තොරව.',
    },
    sort: {
      title: 'Sort කර එකතුවක් එක් කරන්න',
      steps: ['අලුත් table එකේ click කරන්න. **Table Layout › Sort**: **Minutes** අනුව, **Descending**.', 'පහළින් row එකක් එක් කර පළමු cell එකේ `Total` type කරන්න.', 'ඒ row එකේ Minutes cell එකේ click කරන්න. **Table Layout › Formula**, `=SUM(ABOVE)`.'],
      hints: ['අවසාන cell එකේ Tab එබූ විට row එකක් එක් වේ.', 'Formula එක එකතු කරන්නේ එයට කෙළින්ම ඉහළින් ඇති numbers ය, එබැවින් row එක අවසාන එක විය යුතුයි.'],
      success: 'විශාලතම හේතුව ඉහළින්ම, එකතුව Word විසින්ම: මිනිත්තු 1,220.',
    },
    long: {
      title: 'දිගු table එක සූදානම් කරන්න',
      steps: ['**Stops in November** යටතේ ඇති table එකේ click කරන්න.', '**Table Layout** හි **Repeat Header Rows** click කර **Allow row to break across pages** untick කරන්න.', '**AutoFit to Window** tick කරන්න.'],
      hints: ['Table Layout tab එක පෙනෙන්නේ cursor එක table එකක් තුළ ඇති විට පමණි.'],
      success: 'සෑම පිටුවක්ම headings වලින් ඇරඹේ, කිසිදු row එකක් දෙකට නොකැපේ.',
    },
    picture: {
      title: 'Chart එක තැනක රඳවන්න',
      steps: ['Chart පින්තූරය click කරන්න. **Picture Format › Wrap Text › Top and Bottom**.', '**Position › Centered relative to margin**.', '**Lock anchor** tick කරන්න.'],
      hints: ['Position වැඩ කරන්නේ floating පින්තූර මත ය, එබැවින් මුලින්ම wrapping වෙනස් කරන්න.'],
      success: 'Chart එක මැද පිහිටා එහි paragraph එක සමඟ පවතී.',
    },
    fields: {
      title: 'තමන්ම පිරෙන footer එකක්',
      steps: ['Footer එක double-click කරන්න. **Quick Parts › FileName**.', 'Space එකක් type කර, **Quick Parts › Date**. Footer එක වසන්න.', 'Codes බැලීමට [[Alt + F9]] ඔබන්න, සැඟවීමට නැවත ඔබන්න.'],
      hints: ['Alt + F9 ට පෙර document text එකේ click කරන්න.', 'Fields දෙකම Header & Footer tab එකේ Quick Parts menu එකේ ඇත.'],
      success: 'File එක rename කළත් හෙට print කළත් footer එක නිවැරදියි.',
    },
    parts: {
      title: 'Sign-off එක Quick Part එකක් ලෙස save කරන්න',
      steps: ['**Sign-off** යටතේ ඇති paragraph එක select කරන්න. **Insert › Quick Parts › Save Selection to Quick Part Gallery**, නම `signoff`.', '**Second approval** යටතේ හිස් පේළියේ `signoff` type කර [[F3]] ඔබන්න.'],
      hints: ['Prepared සිට Manager දක්වා මුළු වාක්‍යයම select කරන්න.', 'නම එහි පේළියේ තනිව තිබිය යුතුයි. Quick Parts menu එකෙන්ද එය තෝරාගත හැක.'],
      success: 'ඕනෑම සම්මත text එකක් දැන් එක් වචනයක් සහ එක් key එකක් පමණි.',
    },
    form: {
      title: 'Gemba walk form එක සාදන්න',
      steps: [
        '**Area:** ට පසුව **Developer › Drop-Down List** ඇතුළු කරන්න. එහි **Properties** විවෘත කරන්න: title එක `Area`, items `Cutting`, `Sewing`, `Finishing`.',
        '**Date:** ට පසුව **Date Picker** එකක්, title එක `Date`.',
        '**Finding:** ට පසුව **Plain Text**, title එක `Finding`. **Closed:** ට පසුව **Check Box** එකක්.',
      ],
      hints: ['ඔබ දැන් එක් කළ control එක click කළ විට එහි Properties විවෘත වේ.', 'එක් පේළියකට එක් list item එක බැගින් type කරන්න. පසුව Properties වෙනස් කිරීමට control එක right-click කරන්න.'],
      success: 'නිදහසේ type කිරීම වෙනුවට තේරීම් ඇති form එකක්.',
    },
    protect: {
      title: 'Form එක lock කර පුරවන්න',
      steps: ['මෙය අවසානයට කරන්න. **Developer › Restrict Editing**: **Filling in forms** තෝරා, **Yes, Start Enforcing Protection**.', 'Form එක පුරවන්න: area එකක් සහ දිනයක් තෝරන්න.', 'වෙනත් තැනක type කිරීමට උත්සාහ කරන්න: නොහැක.'],
      hints: ['එම pane එකේම Stop Protection මගින් document එක නැවත විවෘත වේ.', 'Control එකක් පිරවීමට එය click කරන්න.'],
      success: 'අනෙක් අයට වෙනස් කළ හැක්කේ ඔබ පිරවීමට දුන් කොටස් පමණි.',
    },
  },
  msgs: {
    'Select the six lines and use Insert › Table › Convert Text to Table.': 'පේළි හය select කර Insert › Table › Convert Text to Table භාවිත කරන්න.',
    'The table should have 3 columns and 6 rows. Undo and select all six lines.': 'Table එකට columns 3 ක් සහ rows 6 ක් තිබිය යුතුයි. Undo කර පේළි හයම select කරන්න.',
    'Convert the text to a table first.': 'මුලින්ම text එක table එකක් කරන්න.',
    'Sort the table by Minutes, Descending.': 'Table එක Minutes අනුව, Descending ලෙස sort කරන්න.',
    'Add a last row that starts with Total.': 'Total ලෙස ඇරඹෙන අවසාන row එකක් එක් කරන්න.',
    'Put the formula =SUM(ABOVE) in the Minutes cell of the Total row.': 'Total row එකේ Minutes cell එකේ =SUM(ABOVE) formula එක දමන්න.',
    'The total should be 1,220. Update the field with F9, or check the numbers above.': 'එකතුව 1,220 විය යුතුයි. F9 මගින් field එක update කරන්න, නැත්නම් ඉහළ numbers පරීක්ෂා කරන්න.',
    'The long table is missing. Undo or reset the document.': 'දිගු table එක නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Turn on Repeat Header Rows for the Stops in November table.': 'Stops in November table එකට Repeat Header Rows on කරන්න.',
    'Untick Allow row to break across pages for the Stops in November table.': 'Stops in November table එකට Allow row to break across pages untick කරන්න.',
    'Tick AutoFit to Window for the Stops in November table.': 'Stops in November table එකට AutoFit to Window tick කරන්න.',
    'The chart picture is missing. Undo or reset the document.': 'Chart පින්තූරය නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Set the chart’s wrapping to Top and Bottom.': 'Chart එකේ wrapping එක Top and Bottom කරන්න.',
    'Set the chart’s position to Centered relative to margin.': 'Chart එකේ position එක Centered relative to margin කරන්න.',
    'Tick Lock anchor for the chart.': 'Chart එකට Lock anchor tick කරන්න.',
    'Insert the FileName field in the footer (Quick Parts › FileName).': 'Footer එකට FileName field එක ඇතුළු කරන්න (Quick Parts › FileName).',
    'Insert the Date field in the footer (Quick Parts › Date).': 'Footer එකට Date field එක ඇතුළු කරන්න (Quick Parts › Date).',
    'Press Alt + F9 to look at the field codes, then press it again.': 'Field codes බැලීමට Alt + F9 ඔබන්න, ඉන්පසු එය නැවත ඔබන්න.',
    'Save the sign-off paragraph as a Quick Part named signoff.': 'Sign-off paragraph එක signoff නමින් Quick Part එකක් ලෙස save කරන්න.',
    'The Quick Part doesn’t hold the sign-off sentence. Select the sentence and save it again with the same name.': 'Quick Part එකේ sign-off වාක්‍යය නැත. වාක්‍යය select කර එම නමින්ම නැවත save කරන්න.',
    'Insert the signoff Quick Part under Second approval (type signoff, then F3).': 'Second approval යටතේ signoff Quick Part එක ඇතුළු කරන්න (signoff type කර, F3).',
    'A line of the form is missing. Undo or reset the document.': 'Form එකේ පේළියක් නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Add the right control after “{0}”: {1}.': '“{0}” ට පසුව නිවැරදි control එක එක් කරන්න: {1}.',
    'Give the Area list its three items: Cutting, Sewing and Finishing.': 'Area list එකට එහි items තුන දෙන්න: Cutting, Sewing සහ Finishing.',
    'Give the control after “{0}” a title in Properties.': '“{0}” ට පසුව ඇති control එකට Properties හි title එකක් දෙන්න.',
    'Start enforcing Filling in forms in the Restrict Editing pane.': 'Restrict Editing pane එකේ Filling in forms ක්‍රියාත්මක කරන්න.',
    'Fill in the form: choose an area from the list.': 'Form එක පුරවන්න: list එකෙන් area එකක් තෝරන්න.',
    'Fill in the form: choose a date.': 'Form එක පුරවන්න: දිනයක් තෝරන්න.',
  },
};

export default wi3;
