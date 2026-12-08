import type { ModuleSi } from '../course';
import { WORD_MSGS } from './word-msgs';

const w6: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය',
  tagline: 'සාමාන්‍ය text පිටුවක්, බෙදා ගත හැකි නිම කළ මාසික වාර්තාවක් බවට පත් කරන්න',
  learn: [
    {
      title: 'කාර්යය',
      body: [
        'පුහුණු document එක යනු මුලින්ම type කළ ආකාරයේ නොවැම්බර් line output වාර්තාවයි: styles නැත, පරතරයට හිස් පේළි, අක්ෂර වින්‍යාස වැරදි, පැරණි line codes සහ US page size එකක්.',
        'පාඨමාලාවේ සියල්ල භාවිත කරමින් එය නිම කළ වාර්තාව බවට පත් කරන්න. සෑම task එකක්ම එක් කොටසක් පරීක්ෂා කරයි; ඕනෑම අනුපිළිවෙළකට ඒවා කරන්න.',
      ],
    },
    {
      title: 'පරීක්ෂණ ලැයිස්තුව',
      table: {
        head: ['පියවර', 'ඉගෙන ගත් තැන'],
        rows: [
          ['Title, Heading 1 සහ Heading 2 styles; 6 pt after, හිස් පේළි නැත', 'පාඩම 3'],
          ['අක්ෂර වින්‍යාසය නිවැරදි කරන්න; Replace (whole words) මගින් “Line 1”, “L01” ලෙස සම්මත කරන්න', 'පාඩම 2'],
          ['Output table, alt text සහිත පින්තූරයක්, bulleted සහ numbered lists', 'පාඩම් 3–4'],
          ['A4, header, page numbers, table of contents එකක්', 'පාඩම 4'],
          ['Comment එකක්, tracked change එකක්, ඉන්පසු සියල්ල accept කරන්න', 'පාඩම 5'],
          ['Check Accessibility, ඉන්පසු PDF එකක්', 'පාඩම 5'],
        ],
      },
      tip: 'යැවීමට පෙර අවසාන පරීක්ෂාව: අක්ෂර වින්‍යාසය, Read Aloud, tracked changes නැත, page numbers, contents update කර ඇත.',
    },
  ],
  tasks: {
    styles: {
      title: 'Styles සහ පරතරය',
      steps: [
        'මාතෘකාවට **Title**, කොටස් නම් හයට **Heading 1** සහ Downtime සහ Changeovers වලට **Heading 2** යොදන්න.',
        'හිස් paragraphs මකා body text එකට **6 pt** space after දෙන්න.',
      ],
      hints: ['හිස් paragraphs දැකීමට ¶ පෙන්වන්න (Ctrl + Shift + 8).', 'Ctrl + A, ඉන්පසු Layout › Spacing After 6 pt.'],
      success: 'මුලින්ම ව්‍යුහය: අනෙක් සියල්ල ගොඩනැගෙන්නේ styles මතයි.',
    },
    clean: {
      title: 'අක්ෂර වින්‍යාසය සහ line codes',
      steps: ['සෑම අක්ෂර වින්‍යාස වැරැද්දක්ම නිවැරදි කරන්න (Review › Editor).', '`Line 1`, `L01` මගින් ප්‍රතිස්ථාපනය කරන්න (Line 10 එලෙසම පවතින සේ Find whole words only).'],
      hints: ['අක්ෂර වින්‍යාස වැරදි පහක්.', 'More >> › Find whole words only, ඉන්පසු Replace All.'],
      success: 'පිරිසිදු text සහ සෑම line code එකකටම එක් අක්ෂර වින්‍යාසයක්.',
    },
    visuals: {
      title: 'Table, පින්තූරය සහ lists',
      steps: [
        '**Output by line** යටතේ, header row එකක් සහිත (numbers දකුණට align කළ) columns 4 ක output table එක ඇතුළු කරන්න.',
        '**In Line with Text**, alt text සහිත පින්තූරයක් හෝ icon එකක් ඇතුළු කරන්න.',
        'Highlights, **bulleted** list එකක් සහ Plan, **numbered** list එකක් කරන්න.',
      ],
      hints: ['Table: Insert › Table, 4 × 6, ඉන්පසු Tab සමඟ type කරන්න.', 'පින්තූරය: Insert › Pictures › Stock Images, ඉන්පසු Picture Format › Alt Text.'],
      success: 'Figures එක බැල්මකින් කියවිය හැක.',
    },
    layout: {
      title: 'A4, header, page numbers සහ contents',
      steps: ['**A4** සහ **Normal** margins සකසන්න.', 'වාර්තාවේ මාතෘකාව සහිත header එකක්; footer එකේ **Page X of Y**.', 'මාතෘකාවට යටින් update කළ **table of contents** එකක්.'],
      hints: ['Layout › Size සහ Margins.', 'Insert › Page Number › Page X of Y; References › Table of Contents.'],
      success: 'එය නිවැරදිව print වන අතර පාඨකයන්ට තමන්ගේ මාර්ගය සොයාගත හැක.',
    },
    review: {
      title: 'Comment කරන්න, වෙනසක් track කරන්න, සියල්ල accept කරන්න',
      steps: ['කොතැනක හෝ **@mention** එකක් සහිත comment එකක් එක් කරන්න.', '**Track Changes** on කර එක් edit එකක් කරන්න.', '**Accept › Accept All Changes and Stop Tracking**.'],
      hints: ['Review › New Comment, @ සහ නමක් type කරන්න.', 'Accept All Changes and Stop Tracking, Track Changesද off කරයි.'],
      success: 'Review කර ඇති අතර, file එකේ අඩක් කළ කිසිවක් ඉතිරිව නැත.',
    },
    final: {
      title: 'අවසාන පරීක්ෂාව සහ PDF',
      steps: ['**Review › Check Accessibility** කර එය සොයාගන්නා ඕනෑම දෙයක් නිවැරදි කරන්න.', '**File › Download as PDF**.'],
      hints: ['ගැටලු නැත යනු සෑම පින්තූරයකම alt text සහ සෑම table එකකම header row එකක් ඇති බවයි.'],
      success: 'අවසන්: PDF එකක් ලෙස යැවීමට සූදානම්, පැහැදිලි, accessible වාර්තාවක්.',
    },
  },
  msgs: WORD_MSGS,
};

export default w6;
