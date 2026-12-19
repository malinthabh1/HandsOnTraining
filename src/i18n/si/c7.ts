import type { ModuleSi } from '../course';
import { PA_MSGS } from './pa-msgs';

const c7: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය',
  tagline: 'List එකේ සිට sharing දක්වා Gemba walk app එක තනිවම හදන්න',
  learn: [
    {
      title: 'කාර්යය',
      body: [
        'මේ පාඨමාලාවේ සියල්ල භාවිත කරමින්, අඩක් සකසා ඇති list එකකින් සහ blank app එකකින් Gemba walk app එක හදන්න.',
        'සෑම task එකක්ම පහත checklist එකේ පේළියකි. ඔබ ඉදිරියට යන විට, ඕනෑම පිළිවෙළකට ඒවා තමන්වම tick වේ.',
      ],
    },
    {
      title: 'Checklist',
      table: {
        head: ['පියවර', 'අවසන් වන්නේ'],
        rows: [
          ['සැලසුම', 'එක් කාර්යයක්, users, screens තුනක්'],
          ['Data', 'Text, Number සහ Date columns පමණක් සහිත, app එකට සම්බන්ධ කළ list එකක්'],
          ['Screens', 'galFindings සහිත scrBrowse, scrDetail, frmFinding සහිත scrEdit'],
          ['ගලායාම', 'Finding එකක් විවෘත කර ආපසු යාම; + New; message එකක් සමඟ Save'],
          ['Formulas', 'Delegate කළ හැකි filter සහ sort; feedback සමඟ SubmitForm'],
          ['ගුණාත්මකභාවය', 'App checker හිස්; සෑම control එකක්ම නම් කර ඇත'],
          ['නිකුත් කිරීම', 'Description, publish කර, group එකක් සමඟ share කර, co-owner කෙනෙක්, list එකද share කර'],
        ],
      },
      tip: 'හිර වුණාද? සෑම පියවරක්ම පාඩම් 2 සිට 6 දක්වා ආවරණය කර ඇති අතර, එක් එක් task එකේ hints එය කොහේදැයි කියයි.',
    },
  ],
  tasks: {
    list: {
      title: 'List එක සකසන්න',
      steps: ['SharePoint හි **Assigned To** මකන්න.', '`Owner` (Single line of text), `DueDate` (Date and time) සහ `Status` (Single line of text) එක් කරන්න.'],
      hints: ['පාඩම 2. නම් වල හිස් තැන් නැත; Choice හෝ Person columns නැත.'],
      success: 'Filter සහ delegate කිරීමට පහසු සරල list එකක්.',
    },
    connect: {
      title: 'App එක list එකට සම්බන්ධ කරන්න',
      steps: ['Studio හි: **Add data › SharePoint › Gemba Walk › GembaFindings**.', 'සම්බන්ධ කළ පසු columns වෙනස් කළොත්, Data pane එකේ **Refresh** කරන්න.'],
      hints: ['පාඩම 2.'],
      success: 'App එක සෑම column එකක්ම දකී.',
    },
    screens: {
      title: 'Screens තුන හදන්න',
      steps: ['`scrBrowse`, `scrDetail` සහ `scrEdit` screens.', 'scrBrowse මත Items `GembaFindings` සහිත `galFindings` gallery එකක්.', 'scrEdit මත GembaFindings මත, Item `galFindings.Selected` සහිත `frmFinding` edit form එකක්.'],
      hints: ['පාඩම 3.'],
      success: 'Browse, detail සහ edit.',
    },
    flow: {
      title: 'එය ගලා යන ලෙස සකසන්න',
      steps: ['galFindings.OnSelect `Navigate(scrDetail, ScreenTransition.Fade)`; scrDetail මත `Back()` සහිත back icon එකක්.', '+ New button එකක්: `NewForm(frmFinding); Navigate(scrEdit)`.', 'Save button එකක් `SubmitForm(frmFinding)`, සහ frmFinding.OnSuccess `Notify("Saved", NotificationType.Success); Back()`.'],
      hints: ['පාඩම 3.'],
      success: 'විවෘත කිරීම, එක් කිරීම සහ save කිරීම: මුළු ක්‍රියාවලියම වැඩ කරයි.',
    },
    filter: {
      title: 'Delegate කළ හැකි ලෙස filter සහ sort කරන්න',
      steps: ['scrBrowse මත `txtSearch` text input එකක් සහ Items `["Open", "In progress", "Closed"]` සහිත `drpStatus` drop-down එකක්.', 'galFindings.Items: `SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)`.'],
      hints: ['පාඩම 4. කහ warning ත්‍රිකෝණයක් නැත.'],
      success: 'සෑම finding එකක්ම ගණන් වේ, අලුත්ම ඒවා පවා.',
    },
    quality: {
      title: 'පිරිසිදු සහ නම් කළ',
      steps: ['**App checker** විවෘත කර එය සොයා ගන්නා සියල්ල නිවැරදි කරන්න.', 'සෑම screen එකක්ම සහ control එකක්ම prefix එකක් සමඟ නම් කරන්න.'],
      hints: ['පාඩම් 5 සහ 6. Icons වලට AccessibleLabel එකක් අවශ්‍යයි.'],
      success: 'අන් අයට කියවිය හැකි සහ විශ්වාස කළ හැකි app එකක්.',
    },
    ship: {
      title: 'එය නිකුත් කරන්න',
      steps: ['Settings හි **description** එකක් ලියන්න.', 'Save කර **publish** කරන්න.', 'Email invitation එකක් සමඟ **Line supervisors** (User) සහ **Kasun Perera** (Co-owner) සමඟ **Share** කරන්න.', 'SharePoint හි **Line supervisors** හට list එක මත **Edit** දෙන්න.'],
      hints: ['පාඩම් 5 සහ 6.'],
      success: 'Live, share කළ, හිමිකරුවෙකු සහිත සහ ලේඛනගත කළ. ඉතා හොඳයි!',
    },
  },
  msgs: PA_MSGS,
};

export default c7;
