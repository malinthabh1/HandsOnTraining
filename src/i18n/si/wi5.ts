import type { ModuleSi } from '../course';

const wi5: ModuleSi = {
  title: 'Review සහ ස්වයංක්‍රීය කිරීම',
  tagline: 'Versions සසඳන්න, තත්පරවලින් text පිරිසිදු කරන්න, macro එකක් record කරන්න, file එක lock කරන්න',
  learn: [
    {
      title: 'වැඩි පාලනයකින් review කිරීම',
      body: [
        '**Show Markup › Specific People** එක් reviewer කෙනෙකුගේ වෙනස්කම් පෙන්වයි. ඉන්පසු **Accept All Changes Shown** accept කරන්නේ ඒවා පමණයි.',
        '**Simple Markup**, **All Markup** සහ **No Markup** වෙනස් කරන්නේ පෙනුම පමණි. වෙනස්කම් තවමත් file එකේ ඇත.',
        'කෙනෙකු tracking නැතිව edit කළත්, **Review › Compare** versions දෙකක් අතර සෑම වෙනසක්ම සලකුණු කරයි. **Combine** reviewers කිහිප දෙනෙකුගේ පිටපත් එකතු කරයි.',
      ],
    },
    {
      title: 'Find and Replace වචනවලට වඩා වැඩි දෙයක් කරයි',
      body: ['[[Ctrl + H]] › **More >>** හි විශේෂ characters, formats සහ wildcards ඇත. මුලින්ම පිටපතක් මත test කරන්න.'],
      table: {
        head: ['Find what', 'Replace with', 'කරන දේ'],
        rows: [
          ['^p^p', '^p', 'හිස් paragraphs ඉවත් කරයි'],
          ['^l', '^p', 'Line breaks, paragraphs බවට හරවයි'],
          ['spaces දෙකක්', 'space එකක්', 'ද්විත්ව spaces ඉවත් කරයි'],
          ['([0-9]{1,2})/([0-9]{1,2})/([0-9]{4})', '\\2/\\1/\\3', 'මාසය සහ දිනය මාරු කරයි (Use wildcards on)'],
          ['Format: Highlight', 'Format: Not Highlight', 'සියලු highlighting ඉවත් කරයි'],
        ],
      },
    },
    {
      title: 'Macros',
      body: [
        '**View › Macros › Record Macro**: නමක් සහ key එකක් දී, පියවර එක් වරක් කර, **Stop Recording** කරන්න. ඔබේ key එක ඒවා නැවත කරයි.',
        'Record කරන විට select කිරීමට [[Ctrl + A]] වැනි **keyboard** එක භාවිත කරන්න.',
        'Word අලුත් macro එකක් තබන්නේ ඔබේම Normal template එකේ, එබැවින් එය ඔබේ සියලු documents වල ක්‍රියා කරයි. Macro එක document එක සමඟ යැවීමට **Store macro in** හි document එක තෝරන්න. එම file එක **.docm** ලෙස save කළ යුතුයි.',
      ],
      tip: 'Macros යනු ක්‍රියාත්මක වන code ය. ඔබ විශ්වාස කරන files වල පමණක් ඒවා enable කරන්න. ඔබේ සමාගම ඒවා අවහිර කර තිබිය හැක.',
    },
    {
      title: 'ආරක්ෂා කර අවසන් කිරීම',
      table: {
        head: ['Tool එක', 'භාවිතය'],
        rows: [
          ['Inspect Document', 'Comments, tracked changes සහ පුද්ගලික තොරතුරු ඉවත් කිරීමට'],
          ['Restrict Editing', 'Comments, tracked changes හෝ forms පමණක් ඉඩ දීමට'],
          ['Encrypt with Password', 'File එක lock කිරීමට. නැති වූ password එකක් නැවත ලබාගත නොහැක'],
          ['Mark as Final', 'එය අවසන් බව කීමට. මෙය සැබෑ ආරක්ෂාවක් නොවේ'],
          ['Sensitivity label', 'එය දැකිය හැක්කේ කාටදැයි පෙන්වීමට: Internal, Confidential'],
        ],
      },
      body: ['PDF options හි **Create bookmarks using Headings** දිගු PDF එකකට click කළ හැකි outline එකක් දෙයි.'],
    },
  ],
  tasks: {
    reviewer: {
      title: 'වරකට එක් reviewer කෙනෙකු බැගින් බලන්න',
      steps: [
        '**Review › Show Markup**: **Kasun Perera** untick කරන්න, එවිට ඔබට පෙනෙන්නේ Rania ගේ වෙනස්කම් පමණි.',
        '**Accept › Accept All Changes Shown**.',
        'නැවත සියලු reviewers පෙන්වන්න. Kasun, target එක 59,000 කර ඇත, එය වැරදියි: එහි click කර **Reject** කරන්න. Text එකක් මාරු කිරීම වෙනස්කම් දෙකකි, පැරණි text එක සහ අලුත් එක, එබැවින් දෙකම reject කරන්න.',
      ],
      hints: ['Accept All Changes Shown ඔබ untick කළ reviewers ගේ වෙනස්කම් එලෙසම තබයි.', 'නිවැරදි target එක 58,000 යි.'],
      success: 'විශ්වාසදායක edits එක් පියවරකින් accept, වැරදි එක reject.',
    },
    compare: {
      title: 'Versions දෙකක් සසඳන්න',
      steps: ['**Review › Compare**. Original: **Changeover checklist v1**. Revised: **Changeover checklist v2**.', 'සලකුණු කළ වෙනස්කම් කියවා, ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Files දෙක මාරු කළොත්, insertions පෙනෙන්නේ deletions ලෙසය.'],
      success: 'කෙනෙකුට Track Changes අමතක වුවත් කිසිවක් මග නොහැරේ.',
      quiz: [
        { q: 'Version 2 edit කර ඇත්තේ tracking නැතිවයි. Mechanic ගැන වෙනස් වූයේ කුමක්ද?', options: ['මිනිත්තු 30, මිනිත්තු 45 විය', 'Mechanic ඉවත් කළා', 'කිසිවක් වෙනස් වුණේ නැත'], why: 'Compare, 30 මකා දැමූ ලෙසද 45 ඇතුළු කළ ලෙසද සලකුණු කරයි.' },
        { q: 'Version 2 හි අලුත් පේළිය කුමක්ද?', options: ['Check the first 10 pieces with quality.', 'Tell planning when the line is running.', 'Record the changeover time on the board.'], why: 'මුළු පේළියම insertion එකක් ලෙස underline කර ඇත.' },
      ],
    },
    spaces: {
      title: 'හිස් පේළි සහ ද්විත්ව spaces ඉවත් කරන්න',
      steps: ['[[Ctrl + H]]. `^p^p` සොයා `^p` ලෙස replace කරන්න, **Replace All**.', 'ඉන්පසු spaces දෙකක් සොයා එක් space එකක් ලෙස replace කරන්න, **Replace All**.'],
      hints: ['හිස් paragraphs සහ spaces බැලීමට ¶ on කරන්න.', 'Word හි, කිසිවක් හමු නොවන තෙක් Replace All නැවත කරන්න.'],
      success: 'Paste කළ text පියවර දෙකකින් පිරිසිදුයි.',
    },
    dates: {
      title: 'Wildcards මගින් මාසය සහ දිනය මාරු කරන්න',
      steps: ['Stops හි දින ඇත්තේ මාසය/දිනය ලෙසයි, උදා: 11/04/2026. ඔබට අවශ්‍ය දිනය/මාසය.', '[[Ctrl + H]] › **More >>** › **Use wildcards** tick කරන්න.', '`([0-9]{1,2})/([0-9]{1,2})/([0-9]{4})` සොයා `\\2/\\1/\\3` ලෙස replace කරන්න, **Replace All** එක් වරක් පමණි.'],
      hints: ['සෑම වරහන් යුගලයක්ම අංක යෙදූ කොටසකි. \\2 යනු දෙවන කොටසයි.', 'එය දෙවරක් කළොත් දින නැවත මාරු වේ.'],
      success: 'සෑම දිනයක්ම එකවර වෙනස් විය: 04/11/2026.',
    },
    highlight: {
      title: 'සියලු highlighting ඉවත් කරන්න',
      steps: ['[[Ctrl + H]], කොටු දෙකම හිස්ව. **Find what** හි click කර, **More >>** › **Format › Highlight**.', '**Replace with** හි click කර, **Format › Not Highlight**. **Replace All**.'],
      hints: ['මුලින්ම Use wildcards untick කරන්න.', 'Format button එක ක්‍රියා කරන්නේ ඔබ අවසන් වරට click කළ කොටුවටයි.'],
      success: 'කහ පාට සියල්ල ගියා, text එක එලෙසම ඇත.',
    },
    macro: {
      title: 'Macro එකක් record කර run කරන්න',
      steps: [
        '**View › Macros › Record Macro**, නම `CleanLayout`, key එක **Alt+1**.',
        '[[Ctrl + A]] ඔබා, **Layout** හි **Spacing After** 6 pt කරන්න. **Stop Recording**.',
        'එය run කිරීමට [[Alt + 1]] ඔබන්න. ඉන්පසු **File › Save As › Word Macro-Enabled Document (*.docm)**.',
      ],
      hints: ['ඉහළින් ඇති කහ තීරුවේ Stop Recording button එකක් ඇත.', 'View › Macros › View Macros, record කළ code එක පෙන්වා run කරයි.'],
      success: 'සෑම සතියකම කරන වැඩක් දැන් එක් key එකකි.',
    },
    inspect: {
      title: 'යැවීමට පෙර inspect කරන්න',
      steps: ['**File › Inspect Document**.', 'ගැටලුවක් ඇති සෑම පේළියකටම **Remove All**.'],
      hints: ['මුලින්ම reviewer task එක අවසන් කරන්න: Remove All ඉතිරි සෑම වෙනසක්ම accept කරයි.', 'කතෘගේ නම ඇත්තේ document properties හිය.'],
      success: 'සැඟවුණු comments හෝ පුද්ගලික තොරතුරු පිටතට නොයයි.',
    },
    finish: {
      title: 'Comments පමණක් ඉඩ දී PDF එක සාදන්න',
      steps: ['මෙය අවසානයට කරන්න. **Review › Restrict Editing**: **Comments**, ඉන්පසු **Yes, Start Enforcing Protection**.', '**File › Export** (Create PDF/XPS) කර **Create bookmarks using: Headings** tick කරන්න.'],
      hints: ['එම pane එකේම Stop Protection මගින් නැවත edit කළ හැක.'],
      success: 'Reviewers ට comment කළ හැක, වෙනස් කළ නොහැක. PDF එකට click කළ හැකි outline එකක් ඇත.',
    },
  },
  msgs: {
    'In Show Markup, untick Kasun Perera so that only Rania’s changes show.': 'Rania ගේ වෙනස්කම් පමණක් පෙනෙන සේ Show Markup හි Kasun Perera untick කරන්න.',
    'Accept all the changes by Rania Haddad.': 'Rania Haddad ගේ සියලු වෙනස්කම් accept කරන්න.',
    'Rania’s changes should be accepted, not rejected. Undo and accept them.': 'Rania ගේ වෙනස්කම් reject නොව accept කළ යුතුයි. Undo කර ඒවා accept කරන්න.',
    'Now reject Kasun’s change to the target.': 'දැන් Kasun, target එකට කළ වෙනස reject කරන්න.',
    'The target should be 58,000. Undo, and reject Kasun’s change.': 'Target එක 58,000 විය යුතුයි. Undo කර Kasun ගේ වෙනස reject කරන්න.',
    'Compare version 1 (original) with version 2 (revised).': 'Version 1 (original), version 2 (revised) සමඟ සසඳන්න.',
    'There are still empty paragraphs. Replace ^p^p with ^p.': 'තවමත් හිස් paragraphs ඇත. ^p^p, ^p ලෙස replace කරන්න.',
    'There are still double spaces. Replace two spaces with one.': 'තවමත් ද්විත්ව spaces ඇත. Spaces දෙකක්, එකක් ලෙස replace කරන්න.',
    'Some dates are still month/day. Use the wildcard search, once.': 'සමහර දින තවමත් මාසය/දිනය ලෙස ඇත. Wildcard search එක එක් වරක් භාවිත කරන්න.',
    'The three dates should read 04/11/2026, 12/11/2026 and 20/11/2026. Undo and try again.': 'දින තුන 04/11/2026, 12/11/2026 සහ 20/11/2026 විය යුතුයි. Undo කර නැවත උත්සාහ කරන්න.',
    'Some text is still highlighted. Replace Highlight with Not Highlight.': 'සමහර text තවමත් highlight වී ඇත. Highlight, Not Highlight ලෙස replace කරන්න.',
    'Record a macro: View › Macros › Record Macro, then Stop Recording.': 'Macro එකක් record කරන්න: View › Macros › Record Macro, ඉන්පසු Stop Recording.',
    'The macro should select everything with Ctrl + A and then set the spacing. Record it again under a new name.': 'Macro එක Ctrl + A මගින් සියල්ල select කර, ඉන්පසු spacing සැකසිය යුතුයි. අලුත් නමකින් නැවත record කරන්න.',
    'Run your macro with its key, or from View › Macros.': 'ඔබේ macro එක එහි key එකෙන්, හෝ View › Macros මගින් run කරන්න.',
    'Save the file as a Word Macro-Enabled Document (*.docm), or the macro is lost.': 'File එක Word Macro-Enabled Document (*.docm) එකක් ලෙස save කරන්න, නැත්නම් macro එක නැති වේ.',
    'Open File › Inspect Document.': 'File › Inspect Document විවෘත කරන්න.',
    'There are still comments in the file. Remove them in the Document Inspector.': 'File එකේ තවමත් comments ඇත. Document Inspector හි ඒවා ඉවත් කරන්න.',
    'There are still tracked changes in the file.': 'File එකේ තවමත් tracked changes ඇත.',
    'The document properties still hold a name. Remove them in the Document Inspector.': 'Document properties හි තවමත් නමක් ඇත. Document Inspector හි එය ඉවත් කරන්න.',
    'Start enforcing Comments in the Restrict Editing pane.': 'Restrict Editing pane එකේ Comments ක්‍රියාත්මක කරන්න.',
    'Make a PDF with “Create bookmarks using: Headings” ticked.': '“Create bookmarks using: Headings” tick කර PDF එකක් සාදන්න.',
  },
};

export default wi5;
