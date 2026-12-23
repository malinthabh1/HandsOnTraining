import type { ModuleSi } from '../course';

const wi4: ModuleSi = {
  title: 'Mail merge',
  tagline: 'එක් ලිපියක්, සෑම line supervisor කෙනෙකුටම පුද්ගලික පිටපතක්',
  learn: [
    {
      title: 'එය වැඩ කරන ආකාරය',
      body: ['**ප්‍රධාන document එක** + **data source එක** = එක් row එකකට එක් පුද්ගලික පිටපතක්. Data source එක සාමාන්‍යයෙන් Excel table එකකි: එක් පුද්ගලයෙකුට එක් row එකක්, එක් field එකකට එක් column එකක්.'],
      table: {
        head: ['FirstName', 'Line', 'Output', 'Target'],
        rows: [
          ['Kasun', 'L01', '12170', '12000'],
          ['Rania', 'L02', '9950', '11000'],
        ],
      },
      tip: 'Headers කෙටියෙන්, spaces නැතිව තබා, merge කරන අතරතුර Excel file එක වසා තබන්න.',
    },
    {
      title: 'පියවර හතර',
      body: [
        '**Start Mail Merge › Letters** (හෝ E-mail Messages, Labels).',
        '**Select Recipients › Use an Existing List**. **Edit Recipient List** මගින් අයෙකු ඉවත් කළ හැක.',
        'Data යා යුතු තැන **Insert Merge Field**.',
        '**Preview Results**, ඉන්පසු print කිරීමට හෝ යැවීමට පෙර සෑම ලිපියක්ම පරීක්ෂා කිරීමට **Finish & Merge › Edit Individual Documents**.',
      ],
    },
    {
      title: 'Number සහ date switches',
      body: ['Numbers සහ dates එන්නේ ඒවායේ Excel format එක නැතිවයි. Field එක right-click කර › **Edit Field** (හෝ **Toggle Field Codes**), switch එකක් එක් කරන්න.'],
      table: {
        head: ['Field code එක', 'පෙන්වන දේ'],
        rows: [
          ['MERGEFIELD Output', '12170'],
          ['MERGEFIELD Output \\# "#,##0"', '12,170'],
          ['MERGEFIELD ReviewDate', '12/1/2026'],
          ['MERGEFIELD ReviewDate \\@ "d MMMM yyyy"', '1 December 2026'],
        ],
      },
      tip: 'Date switch එකක capital MMMM යනු මාසයයි. කුඩා mm යනු මිනිත්තුයි.',
    },
    {
      title: 'Rules, emails සහ labels',
      body: [
        '**Rules › If…Then…Else** එක් එක් කෙනාගේම data අනුව වෙනස් වාක්‍යයක් ලියයි.',
        'Emails සඳහා **Email** column එකක් සහ Outlook අවශ්‍යයි. Labels: පළමු එක සැලසුම් කර, **Update Labels** කරන්න.',
        'Merge කළ ලිපි අලුත් නමකින් save කරන්න. ප්‍රධාන document එක ලබන මාසය සඳහා fields තබා ගනී.',
      ],
      tip: 'සැබෑ Word, Compare to සලකන්නේ සාමාන්‍ය text ලෙසයි. වෙනත් field එකක් සමඟ සැසඳීමට, එහි 0 type කර, Alt + F9 ඔබා, 0 select කර, ඒ වෙනුවට merge field එක ඇතුළු කරන්න.',
    },
  ],
  tasks: {
    connect: {
      title: 'Merge එක අරඹා list එක සම්බන්ධ කරන්න',
      steps: ['**Mailings › Start Mail Merge › Letters**.', '**Select Recipients › Use an Existing List**, **Line supervisors.xlsx** තෝරන්න.'],
      hints: ['List එක සම්බන්ධ වන තෙක් Insert Merge Field අළු පාටව පවතී.'],
      success: 'ලිපිය දැන් පස් දෙනෙකු හඳුනයි.',
    },
    recipients: {
      title: 'නිවාඩු ගොස් සිටින කෙනා ඉවත් කරන්න',
      steps: ['**Edit Recipient List**. **Status** column එක බලන්න.', 'නිවාඩු ගොස් සිටින කෙනා untick කරන්න. **OK** click කරන්න.'],
      hints: ['නිවාඩු ගොස් සිටින්නේ එක් අයෙක් පමණි.'],
      success: 'සෑදිය යුතු ලිපි හතරකි. Excel list එක වෙනස් වී නැත.',
    },
    fields: {
      title: 'Merge fields ඇතුළු කරන්න',
      steps: ['`[name]` select කර **Insert Merge Field › FirstName** තෝරන්න.', '`[line]`, `[output]`, `[target]` සහ `[date]` (ReviewDate භාවිත කරන්න) සඳහාද එසේම කරන්න.', '`[result]` පසු task එකකට තබන්න.'],
      hints: ['වරහන්ද select කරන්න, එවිට ඒවා ඉවත් වේ.', 'Merge field එකක් ලිපියේ «FirstName» ලෙස පෙනේ.'],
      success: 'Fields පහක්, සැමට එක් ලිපියක්.',
    },
    switches: {
      title: 'Numbers සහ දිනය format කරන්න',
      steps: ['**Output** field එක right-click කර › **Edit Field…**, නමට පසුව ` \\# "#,##0"` එක් කරන්න.', '**Target** සඳහාද එසේම කරන්න.', '**ReviewDate** සඳහා ` \\@ "d MMMM yyyy"` එක් කරන්න.'],
      hints: ['එය වැඩ කළාදැයි Preview Results පෙන්වයි: 12,170 සහ 1 December 2026.', 'සෘජු quotes සහ මාසය සඳහා capital M භාවිත කරන්න.'],
      success: 'Merge කළ numbers සහ dates ඔබේ වාර්තාවේ ඉතිරිය මෙන්ම පෙනේ.',
    },
    rule: {
      title: 'එක් එක් ප්‍රතිඵලයට වෙනස් වාක්‍යයක්',
      steps: ['`[result]` select කරන්න. **Rules › If…Then…Else**.', 'Field එක **Output**, **Greater than or equal**, `Target` සමඟ සසඳන්න.', 'Insert this text: `Well done, target met.` Otherwise: `Let us review the plan together.`'],
      hints: ['Compare to හි Target type කරන්න, එවිට එක් එක් කෙනා ඔවුන්ගේම target එක සමඟ සැසඳේ. සැබෑ Word හි මෙම box එක ගන්නේ සාමාන්‍ය text පමණයි: පාඩමේ ඉඟිය බලන්න.', '“Greater than” නොව “Greater than or equal” තෝරන්න.'],
      success: 'Kasun සහ Nimal ට ප්‍රශංසාව; Rania සහ Ayesha ට සැලැස්ම එකට බැලීමට ආරාධනාව.',
    },
    preview: {
      title: 'ලිපි කිහිපයක් preview කරන්න',
      steps: ['**Preview Results** click කරන්න.', '**Next Record** මගින් අවම වශයෙන් තුන් දෙනෙකු බලන්න. සෑම වරම මුළු ලිපියම කියවන්න.'],
      hints: ['Fields අසල අඩු spaces, වැරදි numbers සහ අමුතු dates සොයන්න.'],
      success: 'මෙහි ගත කරන මිනිත්තු දෙකක්, ලැජ්ජා සහගත ලිපියකින් බේරයි.',
    },
    finish: {
      title: 'Finish කර merge කරන්න',
      steps: ['**Finish & Merge › Edit Individual Documents**.', 'ලිපි හතර පරීක්ෂා කරන්න.'],
      hints: ['මුලින්ම recipients, fields සහ rule tasks කරන්න.', 'පසුව ලිපිය වෙනස් කළොත්, නැවත merge කරන්න.'],
      success: 'එක් document එකකින් පුද්ගලික ලිපි හතරක්.',
    },
    quiz: {
      title: 'පරීක්ෂාව: නිතර එන ගැටලු',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['පළමු පිළිතුර switches පාඩමේ ඇත.'],
      success: 'පිරිසිදු list එකක්, preview එකක්, ඉන්පසු finish.',
      quiz: [
        { q: 'Merge කළ පසු output එක 12,170 වෙනුවට 12170 ලෙස පෙන්වයි. එය හදන්නේ කුමක්ද?', options: ['Excel හි comma එක type කිරීම', 'Merge field එකට \\# "#,##0" switch එක එක් කිරීම', 'Field එකේ font එක වෙනස් කිරීම'], why: 'Merge කළ numbers එන්නේ Excel format එක නැතිවයි. \\# switch එක ඒවා Word හි format කරයි.' },
        { q: 'ඔබ address labels sheet එකක් merge කරයි. පළමු label එක සූදානම්. ඊළඟට?', options: ['එය copy කර එක් එක් label එකට paste කිරීම', 'Update Labels click කිරීම', 'එය බොහෝ වරක් print කිරීම'], why: 'Update Labels පළමු label එකේ layout එක අනෙක් සියල්ලටම copy කරයි.' },
        { q: 'Merge එකකට හොඳම Excel list එක කුමක්ද?', options: ['එක් header row එකක්, කෙනෙකුට එක් row එකක්, හිස් rows නැත', 'Merge කළ cells සහිත header rows දෙකක්', 'එක් කෙනෙකුට එක් sheet එකක්'], why: 'Word එක් row එකක් එක් ලිපියක් ලෙස කියවයි, header row එක field නම් දෙයි.' },
      ],
    },
  },
  msgs: {
    'Choose Mailings › Start Mail Merge › Letters.': 'Mailings › Start Mail Merge › Letters තෝරන්න.',
    'Connect the Excel list: Select Recipients › Use an Existing List.': 'Excel list එක සම්බන්ධ කරන්න: Select Recipients › Use an Existing List.',
    'Connect the Excel list first.': 'මුලින්ම Excel list එක සම්බන්ධ කරන්න.',
    'Untick the person whose status is On leave.': 'Status එක On leave ලෙස ඇති කෙනා untick කරන්න.',
    'Only the person on leave should be unticked. Tick the others again.': 'Untick විය යුත්තේ නිවාඩු ගොස් සිටින කෙනා පමණි. අනෙක් අය නැවත tick කරන්න.',
    'The line that starts “{0}” is missing. Undo or reset the document.': '“{0}” ලෙස ඇරඹෙන පේළිය නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Put the {0} field in place of {1}.': '{1} වෙනුවට {0} field එක දමන්න.',
    'Delete the {0} text that is left.': 'ඉතිරිව ඇති {0} text එක මකන්න.',
    'Insert the {0} merge field first.': 'මුලින්ම {0} merge field එක ඇතුළු කරන්න.',
    'The {0} field should show {1} for Kasun. Now it shows {2}.': 'Kasun සඳහා {0} field එක {1} පෙන්විය යුතුයි. දැන් පෙන්වන්නේ {2}.',
    nothing: 'කිසිවක් නැත',
    'Insert an If…Then…Else rule in place of [result].': '[result] වෙනුවට If…Then…Else rule එකක් ඇතුළු කරන්න.',
    'Kasun met the target, so the letter should say “target met”. Delete the rule and check the field, the comparison and the two texts.': 'Kasun target එක සපුරා ඇත, එබැවින් ලිපියේ “target met” තිබිය යුතුයි. Rule එක මකා field එක, සැසඳීම සහ texts දෙක පරීක්ෂා කරන්න.',
    'Rania missed the target, so the letter should offer to review the plan. Delete the rule and check it.': 'Rania ගේ target එක සපුරා නැත, එබැවින් ලිපිය සැලැස්ම review කිරීමට යෝජනා කළ යුතුයි. Rule එක මකා පරීක්ෂා කරන්න.',
    'Someone who makes exactly the target also met it. Use Greater than or equal, compared to Target.': 'හරියටම target එක ළඟා වූ කෙනාද එය සපුරා ඇත. Target සමඟ සසඳා Greater than or equal භාවිත කරන්න.',
    'Delete the [result] text that is left.': 'ඉතිරිව ඇති [result] text එක මකන්න.',
    'Click Preview Results on the Mailings tab.': 'Mailings tab එකේ Preview Results click කරන්න.',
    'Look at three people or more with Next Record.': 'Next Record මගින් තුන් දෙනෙකු හෝ වැඩි ගණනක් බලන්න.',
    'Choose Finish & Merge › Edit Individual Documents.': 'Finish & Merge › Edit Individual Documents තෝරන්න.',
    'The merge should make four letters. Check Edit Recipient List, then merge again.': 'Merge එකෙන් ලිපි හතරක් සෑදිය යුතුයි. Edit Recipient List පරීක්ෂා කර නැවත merge කරන්න.',
    'Some fields are missing from the letter. Finish the fields and rule tasks, then merge again.': 'ලිපියේ සමහර fields නැත. Fields සහ rule tasks අවසන් කර නැවත merge කරන්න.',
  },
};

export default wi4;
