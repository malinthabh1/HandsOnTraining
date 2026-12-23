import type { ModuleSi } from '../course';
import { PPT_MSGS } from './ppt-msgs';

const p3: ModuleSi = {
  title: 'Design සහ visuals',
  tagline: 'Themes, Designer, පින්තූර, icons, shapes, tables සහ SmartArt',
  learn: [
    {
      title: 'Themes සහ Designer',
      body: [
        '**Design › Themes** මගින් සෑම slide එකකටම එකවර fonts, වර්ණ සහ layouts සකසයි. මුලින්ම එය තෝරන්න, ඉන්පසු slide එකින් එක format කරන්න එපා.',
        '**Variants** එකම theme එකට වෙනත් වර්ණ කට්ටල ලබා දෙයි.',
        '**Design › Designer** slide එකක ඇති content එකට layouts යෝජනා කරයි. එකක් යෙදීමට click කරන්න. Placeholders සහ පින්තූරයක් සමඟ එය හොඳින්ම ක්‍රියා කරයි.',
      ],
      tip: 'Company template එකක් ඇත්නම් එය භාවිත කරන්න.',
    },
    {
      title: 'පින්තූර සහ icons',
      table: {
        head: ['කිරීමට', 'මෙය කරන්න'],
        rows: [
          ['පින්තූරයක් ඇතුළු කිරීමට', 'Insert › Pictures, නැත්නම් Stock Images'],
          ['Icon එකක් ඇතුළු කිරීමට', 'Insert › Icons. Graphics Format › Graphics Fill මගින් එහි වර්ණය වෙනස් කරන්න'],
          ['ප්‍රමාණය වෙනස් කිරීමට', 'කොන් handle එකක් drag කරන්න: එය අනුපාතය තබා ගනී'],
          ['Alt text', 'Right-click › View Alt Text. Screen-reader භාවිත කරන්නන් සඳහා එය විස්තර කරන්න'],
        ],
      },
    },
    {
      title: 'Shapes, පෙළගැස්ම සහ අනුපිළිවෙළ',
      body: [
        '**Insert › Shapes.** පරිපූර්ණ square, circle හෝ සෘජු රේඛාවක් සඳහා Shift අල්ලාගෙන සිටින්න.',
        'දේවල් කිහිපයක් select කර (Shift + click), ඉන්පසු **Arrange › Align**: Align Left, Align Top, Distribute Horizontally…',
        '**Ctrl + G** අයිතම එකක් ලෙස චලනය වන සේ group කරයි. **Bring Forward / Send Backward** උඩින් ඇත්තේ කුමක්ද යන්න වෙනස් කරයි.',
      ],
    },
    {
      title: 'Tables, charts සහ SmartArt',
      body: [
        'නිශ්චිත සංඛ්‍යා සඳහා **Insert › Table**. Table Design style එකක් තෝරා numbers දකුණට align කරන්න.',
        '**Charts** ඇතුළු කරන්නේ desktop app එකෙනි; එහි හැදූ charts browser එකේ හොඳින් පෙනේ.',
        '**SmartArt** ලැයිස්තුවක් process, cycle හෝ hierarchy එකක් බවට හරවයි. Bulleted list එකක් select කර **Home › Convert to SmartArt** භාවිත කරන්න.',
      ],
      tip: 'Tab-separated පේළි (Excel හෝ text box එකකින්) table cell එකකට paste කිරීමෙන් cells ඔබ වෙනුවෙන් පිරේ.',
    },
  ],
  tasks: {
    theme: {
      title: 'Theme එකක් සහ variant එකක් යොදන්න',
      steps: ['**Design** tab එක විවෘත කර theme එකක් click කරන්න.', 'ඉන්පසු එය අසල ඇති **Variants** වලින් එකක් තෝරන්න.'],
      hints: ['සෑම slide එකක්ම එකවර වෙනස් වේ: theme එකක අරමුණ එයයි.', 'Variants වර්ණ වෙනස් කරයි, layout එක නොවේ.'],
      success: 'එක් click එකක් සෑම slide එකකම පෙනුම වෙනස් කළ අතර, ඒවා තවමත් ගැළපේ.',
    },
    designer: {
      title: 'Title slide එකේ Designer උත්සාහ කරන්න',
      steps: ['Slide 1 select කරන්න.', '**Design › Designer** click කරන්න.', 'යෝජනාවලින් එකක් click කරන්න.'],
      hints: ['Designer දකුණු පැත්තේ pane එකක් ලෙස විවෘත වේ.', 'එය slide එකේ දැනටමත් ඇති placeholders සහ පින්තූරය සමඟ ක්‍රියා කරයි.'],
      success: 'Designer තත්පර කිහිපයකින් title slide එකට professional layout එකක් ලබා දුන්නා.',
    },
    table: {
      title: 'සංඛ්‍යා table එකකට දමන්න',
      steps: [
        '**Output by line** වෙත යන්න. Figures text box එකේ පේළි copy කරන්න: එහි click කර, [[Ctrl + A]], [[Ctrl + C]].',
        'Text box එකේ දාරය click කර [[Delete]] ඔබන්න.',
        '**Insert › Table** click කර **4 × 6** තෝරන්න.',
        'පළමු cell එක click කර paste කරන්න ([[Ctrl + V]]): සංඛ්‍යා table එක පුරවයි.',
      ],
      hints: ['පේළි tabs මගින් වෙන් කර ඇති නිසා සෑම අගයක්ම තමන්ගේම cell එකට වැටේ.', 'අගයන් type කිරීමටද පුළුවන්; Tab ඊළඟ cell එකට ගෙන යයි.'],
      success: 'Table එකක් නිශ්චිත සංඛ්‍යා කියවීමට සහ සංසන්දනය කිරීමට පහසු කරයි.',
    },
    tstyle: {
      title: 'Table එකට style එකක් දී numbers දකුණට align කරන්න',
      steps: ['Table එක click කර, **Table Design › Table Styles** හි style එකක් තෝරන්න.', 'Number cells (Output, Target සහ % of target) මතින් drag කරන්න.', '**Align Right** ([[Ctrl + R]]) click කරන්න.'],
      hints: ['දකුණට align කළ numbers වල ඉලක්කම් පෙළට සිටින නිසා සංසන්දනය පහසුයි.', 'කැමති නම් header row එකද ඇතුළත් කරන්න: දකුණට align කළ headers ඒවායේ numbers වලට ඉහළින් සිටී.'],
      success: 'Numbers ඒවායේ ඉලක්කම් අනුව පෙළට සිටී.',
    },
    icons: {
      title: 'සෑම highlight එකකටම icon එකක් එක් කරන්න',
      steps: [
        '**Highlights** හි, bullets box එක select කර ඉඩ සෑදීමට එහි වම් දාරය දකුණට drag කරන්න.',
        '**Insert › Icons** click කර icons තුනක් එක් කරන්න: එක් highlight එකකට එකක්.',
        'සෑම icon එකක්ම එහි highlight එක අසලට, එකක් යට එකක් වන සේ drag කරන්න.',
        'ඒවාට theme වර්ණයක් දෙන්න: **Graphics Format › Graphics Fill**.',
        'තුනම select කර (Shift + click) **Arrange › Align › Align Left** click කරන්න.',
      ],
      hints: ['අලුත් icons slide එකේ මැද එකක් අසල එකක් ලෙස දිස්වේ.', 'පේළිවලට වඩා ඒවා උස නම්, කුඩා කිරීමට කොනක් drag කරන්න.'],
      success: 'Icons පෙළට සිටින අතර theme එකට ගැළපේ.',
    },
    alt: {
      title: 'සෑම පින්තූරයකටම සහ icon එකකටම alt text එක් කරන්න',
      steps: ['සෑම පින්තූරයක්ම සහ icon එකක්ම right-click කරන්න › **View Alt Text**.', 'එය පෙන්වන දේ විස්තර කරන්න, නැත්නම් කිසිවක් එක් නොකරයි නම් **Mark as decorative** tick කරන්න.'],
      hints: ['Title slide පින්තූරයටද alt text අවශ්‍යයි.', 'Review › Check Accessibility ඔබට මඟ හැරුණු ඒවා ලැයිස්තු කරයි.'],
      success: 'දැන් screen-reader භාවිත කරන්නන්ටද එකම පණිවිඩය ලැබේ.',
    },
    smart: {
      title: 'දෙසැම්බර් සැලැස්ම SmartArt process එකක් බවට හරවන්න',
      steps: ['**Plan for December** හි bullets තුළ click කරන්න.', '**Home › Convert to SmartArt** click කර **Basic Process** තෝරන්න.'],
      hints: ['සැලැස්මක් යනු පියවර අනුපිළිවෙළකි, එබැවින් process layout එකක් ගැළපේ.', 'Insert › SmartArt ද ක්‍රියා කරයි: ඉන්පසු text pane එකේ පියවර type කර bullets මකන්න.'],
      success: 'සැලැස්ම බැලූ බැල්මටම පියවර ලෙස කියවිය හැක.',
    },
  },
  msgs: PPT_MSGS,
};

export default p3;
