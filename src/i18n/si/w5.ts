import type { ModuleSi } from '../course';
import { WORD_MSGS } from './word-msgs';

const w5: ModuleSi = {
  title: 'Review, share සහ print',
  tagline: 'Comments, Track Changes, බෙදා ගැනීම, accessibility සහ PDF',
  learn: [
    {
      title: 'Comments සහ @mentions',
      body: [
        'Text select කරන්න › **Review › New Comment** ([[Ctrl + Alt + M]]).',
        'කෙනෙකු සම්බන්ධ කර ගැනීමට **@** සහ නමක් type කරන්න: ඔවුන්ට එම ස්ථානයට link එකක් සහිත email එකක් ලැබේ.',
        'සංවාදය එකට පවතින සේ thread එක තුළම **Reply** කර, කරුණ අවසන් වූ විට එය **Resolve** කරන්න.',
      ],
    },
    {
      title: 'Track Changes',
      body: [
        '**Review › Track Changes** (browser එකේ: ඉහළ දකුණේ ඇති **Editing › Reviewing** switch එක). එක් කිරීම් underline ලෙසද, මැකීම් කපා හැරි ලෙසද, එක් එක් reviewer ගේ colour එකෙන් පෙනේ.',
        '**Review › Next**, ඉන්පසු එක් එක් වෙනස **Accept** හෝ **Reject** කරන්න. Accept සහ Reject හි එක් පුද්ගලයෙකුගේ “all changes by” ද ඇත.',
        'සමාගමෙන් පිටතට යැවීමට පෙර, tracked changes හෝ comments ඉතිරිව නැති බව පරීක්ෂා කර, Track Changes off කරන්න.',
      ],
    },
    {
      title: 'බෙදා ගැනීම සහ එකට වැඩ කිරීම',
      body: [
        '**Share › Specific people**, ඉන්පසු **Can edit** හෝ **Can view**. සැමදෙනා එක් version එකක වැඩ කරන සේ, attachment එකක් නොව link එක යවන්න.',
        'කිහිප දෙනෙකුට එකවර edit කළ හැක. **File › Version History** පෙර versions පෙන්වා නැවත ලබා දෙයි.',
        '**Review › Check Accessibility** නැති alt text, header row නැති tables සහ වෙනත් ගැටලු ලැයිස්තු කරයි.',
      ],
    },
    {
      title: 'PDF ලෙස save කිරීම සහ print කිරීම',
      body: [
        'Browser: **File › Download as PDF** (හෝ Print to PDF). Desktop: File › Save a Copy › PDF. යැවීමට පෙර PDF එක පරීක්ෂා කරන්න.',
        '**Ctrl + P** සෑම පිටුවක්ම පෙන්වයි. අවශ්‍ය දේ පමණක් print කරන්න: Pages `2-3` හෝ `2`.',
      ],
      tip: 'යැවීමට පෙර අවසාන පරීක්ෂාව: අක්ෂර වින්‍යාසය, Read Aloud, tracked changes නැත, page numbers, contents update කර ඇත.',
    },
  ],
  tasks: {
    comment: {
      title: 'Comment සහ @mention',
      steps: [
        '**Downtime** කොටසේ **6.5 hours** select කරන්න.',
        '**Review › New Comment** ([[Ctrl + Alt + M]]).',
        '`@` type කර නමක් තෝරන්න (ඔබේ සහකරු, හෝ Kasun), ඉන්පසු “can you confirm these hours?” වැනි කෙටි ප්‍රශ්නයක්. **Post** click කරන්න.',
      ],
      hints: ['New Comment ට පෙර “6.5” සහ “hours” දෙකම select කරන්න.', '@ ට පසු නමක් type කරගෙන යන්න, නැත්නම් පළමු යෝජනාව ගැනීමට Tab ඔබන්න.'],
      success: 'ඔබ සඳහන් කළ පුද්ගලයාට, වාර්තාව මේ ස්ථානයේම විවෘත කරන email එකක් ලැබේ.',
    },
    reply: {
      title: 'Rania ට reply කර resolve කරන්න',
      steps: ['**Comments** විවෘත කරන්න (ඉහළ දකුණේ). Rania, Summary ගැන ප්‍රශ්නයක් ඇසුවාය.', 'එයට reply කරන්න, උදාහරණයක් ලෙස “Added below: downtime on L02.”', '**Resolve thread** click කරන්න.'],
      hints: ['Reply box එක දැකීමට Rania ගේ comment card එක click කරන්න.', 'Resolve, thread එක තබා ගන්නා නමුත් margin එකෙන් සඟවයි.'],
      success: 'Replies සංවාදය එක තැනක තබයි; resolve කිරීම එය නැති නොකර වසයි.',
    },
    track: {
      title: 'නිවැරදි කිරීමක් track කරන්න',
      steps: [
        '**Review › Track Changes** on කරන්න (හෝ ඉහළ දකුණේ **Editing**, **Reviewing** වෙත මාරු කරන්න).',
        'Summary හි මුළු එකතුව 57,560 නොව **57,650** විය යුතුයි. `57,560` select කර `57,650` type කරන්න.',
        'පැරණි number එක කපා හැර ඇති බවත්, අලුත් එක underline කර ඇති බවත් බලන්න.',
      ],
      hints: ['Edit කිරීමට පෙර status bar එකේ Track Changes: On ලෙස ඇති බව පරීක්ෂා කරන්න.', 'Tracking off ව edit කළා නම්, undo (Ctrl + Z) කර, එය on කර නැවත edit කරන්න.'],
      success: 'ඔබ වෙනස් කළ දේ කතෘට හරියටම පෙනෙන අතර එය accept හෝ reject කළ හැක.',
    },
    kasun: {
      title: 'Kasun ගේ වෙනස්කම් accept හෝ reject කරන්න',
      steps: [
        'Kasun, Track Changes on කර වාර්තාව edit කළේය: Downtime, Changeovers සහ Sign-off හි වෙනස්කම් තුනක්.',
        'ඔහුගේ එක් එක් වෙනසට යාමට **Review › Next** භාවිත කර, ඉන්පසු එය **Accept** හෝ **Reject** කරන්න.',
        'නැත්නම් **Accept › Accept All Changes by Kasun Perera** භාවිත කරන්න.',
      ],
      hints: ['Accept සහ Reject menus මත hover කරන්න: ඒවායේ එක් වෙනසක් සහ සියලු වෙනස්කම් සඳහා options ඇත.', 'පසුගිය task එකේ ඔබේම tracked change එක තිබිය හැක.'],
      success: 'සෑම වෙනසකටම තීරණයක් ඇත. Kasun ගේ කිසිවක් අඩක් කළ තත්ත්වයේ නැත.',
    },
    share: {
      title: 'Can view ලෙස share කරන්න',
      steps: ['**Share** click කරන්න (ඉහළ දකුණේ).', 'ඔබේ සහකරුගේ නම type කර, **Can view** සකසා, **Send** click කරන්න.'],
      hints: ['පුහුණු dialog එකකි: කිසිවක් යවනු නොලැබේ. Email address එකක් නොව, Partner වැනි නමක් type කරන්න.'],
      success: 'ඔවුන්ට කියවීමට සහ comment කිරීමට හැකි නමුත්, වාර්තාව වෙනස් කළ නොහැක.',
    },
    access: {
      title: 'Accessibility පරීක්ෂා කර ගැටලු නිවැරදි කරන්න',
      steps: [
        '**Review › Check Accessibility**.',
        'එක් එක් ගැටලුව වෙත යාමට එය click කර, එය නිවැරදි කරන්න (chart පින්තූරයට alt text, table එකට header row එකක්).',
        'කිසිදු ගැටලුවක් හමු නොවූ බව pane එක පවසන විට අවසන්.',
      ],
      hints: ['Alt text: පින්තූරය select කරන්න › Picture Format › Alt Text.', 'Header row: table එක තුළ click කරන්න › Table Design › Header Row.'],
      success: 'Screen readers භාවිත කරන අයට මුළු වාර්තාවම අනුගමනය කළ හැක.',
    },
    pdf: {
      title: 'වාර්තාවේ පිටුවල PDF එකක්',
      steps: [
        'පිටුව 1 යනු මාතෘකාව සහ contents ය. පිටු ගණන සඳහා status bar එක පරීක්ෂා කරන්න.',
        '**File › Download as PDF**, **Pages** තෝරා වාර්තාවේ පිටු type කරන්න, උදා: `2-3`.',
        '**Download** click කරන්න.',
      ],
      hints: ['වාර්තාව පිටුව 2 න් (page break එකට පසු) ආරම්භ වී අවසාන පිටුව දක්වා දිවෙයි.', 'පරාසය hyphen එකක් සමඟ type කරන්න: 2-3.'],
      success: 'මිනිසුන්ට අවශ්‍ය පිටු පමණක් ඇති read-only පිටපතක්.',
    },
  },
  msgs: WORD_MSGS,
};

export default w5;
