import type { ModuleSi } from '../course';

const wi1: ModuleSi = {
  title: 'Styles සහ templates',
  tagline: 'ඔබේම styles, අංක යෙදූ headings, themes සහ template එකක්',
  learn: [
    {
      title: 'Desktop app එක, සහ ඉක්මන් උපක්‍රම හයක්',
      body: ['Review කිරීමට සහ සුළු edits වලට Word for the web හොඳයි. Section breaks, cross-references, mail merge, forms, Compare සහ macros සඳහා **desktop app** එක අවශ්‍යයි. මේ පුහුණුවේ පෙන්වන්නේ එහි ribbon එකයි.'],
      keys: ['ඔබ අවසන් වරට කළ දේ නැවත කරයි: style එකක්, colour එකක්, අලුත් row එකක්', 'Text හි සිරස් කොටසක් select කරයි', 'Formatting පමණක් copy කර paste කරයි (පැරණි versions වල Ctrl + Shift)', 'ඔබ අවසන් වරට edit කළ තැනට ආපසු යයි', 'Type කර Enter ඔබන්න: නියැදි text ලැබේ'],
      tip: 'Word හට PDF එකක් edit කළ හැකි document එකක් ලෙසද විවෘත කළ හැක (File › Open). පසුව layout එක පරීක්ෂා කරන්න.',
    },
    {
      title: 'Paragraph එකින් එක නොව, style එක වෙනස් කරන්න',
      body: [
        'Home gallery එකේ **style එකක් right-click** කරන්න › **Modify**: font, size, colour, spacing.',
        'නැත්නම් එක් paragraph එකක් ඔබ කැමති ලෙස format කර, එහි style එක right-click කරන්න › **Update to Match Selection**. ඒ style එක ඇති සියලු paragraphs එය අනුගමනය කරයි.',
        'Styles pane එකේ ([[Ctrl + Alt + Shift + S]]) **New Style** මගින් Note වැනි ඔබේම style එකක් සෑදිය හැක.',
      ],
      table: {
        head: ['Setting එක', 'වැදගත් වන්නේ ඇයි'],
        rows: [
          ['Based on', 'මව් style එකේ වෙනසක් පහළට ගලා යයි'],
          ['Style for following paragraph', 'Heading එකකට පසු Enter එබූ විට body text ලැබේ'],
          ['Keep with next', 'Heading එකක් පිටුවක පහළ තනිව නොසිටී'],
          ['Space after', 'හිස් paragraphs වෙනුවට යොදා ගනී'],
        ],
      },
    },
    {
      title: 'අංක යෙදූ headings',
      body: ['Heading අංක කිසිදා අතින් type නොකරන්න. **Home › Multilevel List** හි Heading 1 සහ Heading 2 පෙන්වන තේරීම, ඒවාට 1, 1.1, 1.2, 2 ලෙස අංක යොදයි.', 'කොටසක් ගෙන ගිය විට සියල්ලටම, cross-references වලටද, නැවත අංක යෙදේ.'],
    },
    {
      title: 'Themes සහ templates',
      body: [
        '**Design › Themes** සියලු styles වල colours සහ fonts එකවර වෙනස් කරයි. එම theme එකම Excel සහ PowerPoint හිද වැඩ කරයි.',
        '**File › Save As › Word Template (.dotx)** styles, header සහ layout එක මුල් පිටපතක් ලෙස තබා ගනී. Template එකක් විවෘත කළ විට නමක් නැති අලුත් document එකක් ඇරඹෙන නිසා මුල් පිටපත වෙනස් නොවේ.',
      ],
      tip: 'කණ්ඩායමේ template එක පොදු SharePoint library එකක තබා, අවසාන පිටුවේ එහි භාරකරු සහ version එක සඳහන් කරන්න.',
    },
  ],
  tasks: {
    modify: {
      title: 'Heading 1 වෙනස් කරන්න',
      steps: ['**Home** හි Styles gallery එකේ **Heading 1** right-click කරන්න › **Modify…**', 'Size එක `18` ලෙස සකසා, **Bold** on කර, **Keep with next** tick වී ඇති බව බලන්න. **OK** click කරන්න.'],
      hints: ['Text කිසිවක් select කිරීම අවශ්‍ය නැත: ඔබ වෙනස් කරන්නේ style එකමයි.', 'Styles Pane button එකේද එක් එක් style එක අසල Modify… ඇත.'],
      success: 'ප්‍රධාන headings හයම එකවර වෙනස් විය.',
    },
    match: {
      title: 'Heading 2 ගැළපෙන සේ update කරන්න',
      steps: ['**Downtime** heading එක select කරන්න. එය **Italic** කර **තැඹිලි** font colour එකක් දෙන්න.', 'Gallery එකේ **Heading 2** right-click කරන්න › **Update Heading 2 to Match Selection**.', '**Changeovers** බලන්න: එයද වෙනස් වී ඇත.'],
      hints: ['Style එක right-click කරන විට cursor එක Downtime තුළ තබා ගන්න.', 'තැඹිලි කොටුව Font Color menu එකේ අවසාන එකයි.'],
      success: 'එක් උදාහරණයක් format කරන්න, ඉතිරිය style එකට භාර දෙන්න.',
    },
    note: {
      title: 'Note style එකක් සාදන්න',
      steps: ['**Styles Pane** විවෘත කර **New Style** click කරන්න.', 'එය `Note` ලෙස නම් කර, **Normal** මත පදනම් කර, **Italic** on කර, colour එක **Grey** කරන්න. **OK** click කරන්න.'],
      hints: ['Styles Pane button එක Home හි gallery එක අසල ඇත.', 'නම වැරදුණා නම්, නිවැරදි නමින් තවත් එකක් සාදන්න.'],
      success: 'ඔබේම style එකක් gallery එකේ සූදානම්.',
    },
    apply: {
      title: 'F4 සමඟ Note තුන් වරක් යොදන්න',
      steps: ['Paragraphs තුනක් “Note:” ලෙස ඇරඹේ. පළමු එක තුළ click කර gallery එකේ **Note** click කරන්න.', 'දෙවැන්න තුළ click කර [[F4]] ඔබන්න. තෙවැන්නටද එසේම කරන්න.'],
      hints: ['Notes ඇත්තේ Summary, Downtime සහ Plan for December යටතේය.', 'F4 ඔබ අවසන් වරට කළ දේ නැවත කරයි, එබැවින් මුලින්ම style එක යොදන්න.'],
      success: 'F4 බොහෝ දේ නැවත කරයි: styles, colours, rows ඇතුළු කිරීම.',
    },
    number: {
      title: 'Headings වලට අංක යොදා, කොටසක් ගෙන යන්න',
      steps: ['**Home › Multilevel List** (1.1 button එක) › **1 Heading 1, 1.1 Heading 2**.', '**View › Navigation Pane** විවෘත කර, **Issues and actions** මුලට එන සේ **Output by line** මතට අදින්න.', 'අංක තමන්ම වෙනස් වන අයුරු බලන්න.'],
      hints: ['Heading එකක් තවත් එකක් මතට දැමූ විට, එහි මුළු කොටසම ඊට ඉහළින් යයි.', 'Multilevel List button එක Numbering අසල ඇත.'],
      success: 'Issues and actions දැන් 3 යි, 3.1 සහ 3.2 සමඟ. ඔබ අංක කිසිවක් type කළේ නැත.',
    },
    theme: {
      title: 'සමාගමේ theme එක යොදන්න',
      steps: ['**Design › Themes › Company**.', 'ඔබ විසින්ම නොසැකසූ fonts සහ heading colours theme එක අනුගමනය කරයි.'],
      hints: ['ඔබේ තැඹිලි Heading 2 තැඹිලි ලෙසම පවතී, මන්ද ඒ style එකට ඔබ වෙනම colour එකක් දුන් බැවිනි.'],
      success: 'එක් click එකකින් මුළු වාර්තාවේම පෙනුම වෙනස් වේ.',
    },
    template: {
      title: 'Template එකක් ලෙස save කරන්න',
      steps: ['**File › Save As**.', 'එය `Monthly report template` ලෙස නම් කර, type එක ලෙස **Word Template (*.dotx)** තෝරන්න. **Save** click කරන්න.'],
      hints: ['Save as type ඇත්තේ file නමට යටින්.'],
      success: 'ලබන මාසය File › New › Personal මගින්, සියලු styles සූදානම්ව ඇරඹේ.',
    },
    quiz: {
      title: 'පරීක්ෂාව: styles හැසිරෙන ආකාරය',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['පාඩමේ ඇති settings table එක බලන්න.'],
      success: 'වැඩිම වැඩ ඉතිරි කරන්නේ Based on සහ Keep with next ය.',
      quiz: [
        { q: 'ඔබ Normal හි font එක වෙනස් කරයි. Normal මත පදනම් වූ style එකකට කුමක් වේද?', options: ['කිසිවක් නැත, සෑම style එකක්ම තනිව පවතී', 'එයට තමන්ගේම font එකක් නැත්නම් එයද වෙනස් වේ', 'එය මැකේ'], why: 'මව් style එකේ වෙනසක්, එය මත පදනම් වූ සෑම style එකකටම පහළට ගලා යයි.' },
        { q: 'Heading එකක “Keep with next” කරන්නේ කුමක්ද?', options: ['Heading එක, එයට යටින් ඇති text එක සමඟ එකම පිටුවේ තබයි', 'Heading එක ඊළඟ පිටුවට copy කරයි', 'Heading එක contents එකට link කරයි'], why: 'Heading එකක් පිටුවක පහළ තනිව ඉතිරි වීම එය වළක්වයි.' },
      ],
    },
  },
  msgs: {
    'Set the size of the Heading 1 style to 18 (right-click it › Modify).': 'Heading 1 style එකේ size එක 18 කරන්න (එය right-click › Modify).',
    'Turn on Bold in the Heading 1 style.': 'Heading 1 style එකේ Bold on කරන්න.',
    'Tick Keep with next in the Heading 1 style.': 'Heading 1 style එකේ Keep with next tick කරන්න.',
    'Format the Downtime heading, then right-click Heading 2 › Update Heading 2 to Match Selection.': 'Downtime heading එක format කර, Heading 2 right-click කරන්න › Update Heading 2 to Match Selection.',
    'Heading 2 is not italic yet. Make Downtime italic, then update the style again.': 'Heading 2 තවම italic නැත. Downtime italic කර, style එක නැවත update කරන්න.',
    'Heading 2 is not orange yet. Colour Downtime orange, then update the style again.': 'Heading 2 තවම තැඹිලි නැත. Downtime තැඹිලි පාට කර, style එක නැවත update කරන්න.',
    'Make a new style called Note (Styles Pane › New Style).': 'Note නමින් අලුත් style එකක් සාදන්න (Styles Pane › New Style).',
    'Base the Note style on Normal.': 'Note style එක Normal මත පදනම් කරන්න.',
    'The Note style should be italic and grey. Use Modify to change it.': 'Note style එක italic සහ අළු පාට විය යුතුයි. වෙනස් කිරීමට Modify භාවිත කරන්න.',
    '{0} of the three “Note:” paragraphs still need the Note style.': '“Note:” paragraphs තුනෙන් {0} කට තවමත් Note style එක අවශ්‍යයි.',
    'All three have the style. Now try F4: click in a note, apply Note, click in the next one and press F4.': 'තුනටම style එක ඇත. දැන් F4 උත්සාහ කරන්න: note එකක click කර, Note යොදා, ඊළඟ එකේ click කර F4 ඔබන්න.',
    'Turn on the multilevel list that numbers Heading 1 and Heading 2.': 'Heading 1 සහ Heading 2 ට අංක යොදන multilevel list එක on කරන්න.',
    'A heading is missing. Undo or reset the document.': 'Heading එකක් නැත. Undo කරන්න, නැත්නම් document එක නැවත සකසන්න.',
    'Move Issues and actions above Output by line in the Navigation Pane.': 'Navigation Pane එකේ Issues and actions, Output by line ට ඉහළින් ගෙන යන්න.',
    'Choose Design › Themes › Company.': 'Design › Themes › Company තෝරන්න.',
    'Save the document as a Word Template (*.dotx) with File › Save As.': 'File › Save As මගින් document එක Word Template (*.dotx) එකක් ලෙස save කරන්න.',
    'Put the word “template” in the file name, so people know what it is.': 'එය කුමක්දැයි අනෙක් අය දැන ගන්නා සේ file නමට “template” යන වචනය එක් කරන්න.',
  },
};

export default wi1;
