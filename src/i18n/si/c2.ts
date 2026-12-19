import type { ModuleSi } from '../course';
import { PA_MSGS } from './pa-msgs';

const c2: ModuleSi = {
  title: 'Data',
  tagline: 'App එක සඳහා SharePoint list එකක්, එය සම්බන්ධ කිරීම සහ delegation',
  learn: [
    {
      title: 'SharePoint list එකක් ඇයි',
      body: [
        '**SharePoint list** එකක් යනු team site එකක ඇති table එකකි: Microsoft 365 සමඟ නොමිලේ, බෙදා ගත හැකි, permissions සහ version history සහිත, lock වන file එකක් නැති.',
        'Test එකකට Excel files හොඳයි, නමුත් කිහිප දෙනෙකු එකවර ලියන විට කැඩේ. Dataverse ප්‍රබලයි, නමුත් premium වේ.',
      ],
    },
    {
      title: 'Gemba app එක සඳහා columns',
      table: {
        head: ['Column', 'Type', 'ඇයි'],
        rows: [
          ['Title', 'Single line of text', 'හමු වූ දේ (list එකේ built-in column එක)'],
          ['Area', 'Single line of text', 'Cutting, Sewing, Finishing…'],
          ['Severity', 'Number', '1 (සුළු) සිට 5 (line එක නවත්වන්න) දක්වා'],
          ['AuditDate', 'Date and time', 'එය හමු වූ දිනය'],
          ['Owner', 'Single line of text', 'එය නිවැරදි කරන්නේ කවුද'],
          ['DueDate', 'Date and time', 'එය නිවැරදි කළ යුතු දිනය'],
          ['Status', 'Single line of text', 'Open, In progress, Closed'],
        ],
      },
      tip: 'Text, Number සහ Date පමණක් භාවිත කරන්න. Choice, Person සහ Lookup columns filter, sort සහ delegate කිරීම අපහසුයි: ඒ වෙනුවට choices app එකේ තබන්න.',
    },
    {
      title: 'නම්: හිස් තැන් නැතිව',
      body: [
        'සෑම column එකකටම **display name** එකක් සහ **internal name** එකක් ඇත. Formulas භාවිත කරන්නේ column එක හදන විට සැකසෙන internal name එකයි, එය **කිසිදා වෙනස් නොවේ**.',
        '“Due Date” ලෙස හැදූ column එකකට `Due_x0020_Date` යන internal name එක ලැබේ. එය `DueDate` ලෙස හදන්න; කැමති නම් display name එක පසුව වෙනස් කරන්න.',
      ],
    },
    {
      title: 'App එක සම්බන්ධ කරන්න',
      body: [
        'Studio හි: **Data** pane › **Add data** › **SharePoint** › site එක › list එක tick කරන්න › **Connect**.',
        'List එකේ columns වෙනස් කළාද? ඔබ **refresh** කරන තුරු app එකට එම වෙනස නොපෙනේ: Data pane › list එක › **…** › **Refresh**.',
        'වෙනත් ප්‍රයෝජනවත් standard connectors: **Office 365 Users** (නම් සහ photos) සහ **Office 365 Outlook** (email එකක් යැවීම).',
      ],
    },
    {
      title: 'Delegation',
      body: [
        'විශාල list එකක් සමඟ, Power Apps filter සහ sort කිරීමට SharePoint ගෙන් ඉල්ලා, තමාට අවශ්‍ය rows පමණක් ආපසු ලබා ගනී. එය **delegation** යි.',
        'Formula එකක කොටසක් SharePoint හට run කළ නොහැකි නම්, Power Apps ආපසු ගෙනෙන්නේ **මුල් items 500** (උපරිම 2,000) පමණක් වන අතර ඒවා මත වැඩ කරයි. Findings 2,140 ක් සමඟ, අලුත්ම ඒවා error එකක් නැතිවම මග හැරේ.',
        'SharePoint වෙත delegate කළ හැකි: `=` `<` `>` `And` `Or` සහිත `Filter`, `StartsWith`, column එකක් මත `Sort` සහ `SortByColumns`, `LookUp`. Delegate කළ නොහැකි: `Search`, `in`, list එක මත `CountRows` සහ `Sum`.',
      ],
      tip: 'කහ ත්‍රිකෝණයක් සහ නිල් යටි ඉරක් යනු delegation warning එකකි. එය list එක වැඩෙන තුරු බලා සිටින bug එකකි: formula එක නිවැරදි කරන්න.',
    },
  ],
  tasks: {
    person: {
      title: 'Person column එක මකන්න',
      steps: ['SharePoint site එක විවෘතයි: GembaFindings list එක අඩක් සකසා ඇත.', '**Assigned To** column header එක click කර › **Column settings › Edit** › **Delete**.'],
      hints: ['Person columns filter සහ delegate කිරීම අපහසුයි.', 'ඊළඟ task එකේදී Owner text column එකක් ඒ වෙනුවට එයි.'],
      success: 'සරල column types මගින් app එක සරලව සහ වේගවත්ව තබයි.',
    },
    owner: {
      title: 'Owner column එකක් එක් කරන්න',
      steps: ['**Add column** › **Single line of text** click කරන්න.', 'එය `Owner` ලෙස නම් කර **Save** click කරන්න.'],
      hints: ['Single line of text යනු SharePoint හි Text type එකයි.'],
      success: 'සෑම finding එකක්ම නිවැරදි කරන්නේ කවුදැයි Owner කියයි.',
    },
    due: {
      title: 'හිස් තැනක් නැතිව DueDate column එකක් එක් කරන්න',
      steps: ['**Add column** › **Date and time**.', 'එය එක වචනයක් ලෙස `DueDate` නම් කර **Save** කරන්න.'],
      hints: ['නමේ හිස් තැනක් internal name එකේ _x0020_ බවට පත් වේ, සදහටම.', 'වැරදීමකින් Due Date හැදුවා නම්, එය මකා DueDate එක් කරන්න.'],
      success: 'DueDate හි internal name එක DueDate ය: formulas වල භාවිතයට පහසුයි.',
    },
    status: {
      title: 'Status column එකක් text ලෙස එක් කරන්න',
      steps: ['**Add column** › **Single line of text** (Choice නොවේ).', 'එය `Status` ලෙස නම් කර **Save** කරන්න.'],
      hints: ['App එක drop-down එකක් මගින් choices (Open, In progress, Closed) ලබා දෙයි.'],
      success: 'Text මගින් filter කිරීම සහ delegation සරලව තබයි. අගයන් පාලනය කරන්නේ app එකයි.',
    },
    connect: {
      title: 'App එක list එකට සම්බන්ධ කරන්න',
      steps: ['**Back to Power Apps Studio** click කරන්න.', '**Add data** › **SharePoint** › **Gemba Walk** › **GembaFindings** tick කරන්න › **Connect** click කරන්න.'],
      hints: ['Add data ඇත්තේ command bar එකේ සහ Data pane එකේය.', 'Data pane එක app එකේ data sources පෙන්වයි.'],
      success: 'App එකට දැන් GembaFindings කියවීමට සහ ලිවීමට හැක.',
    },
    refresh: {
      title: 'Column එකක් එක් කර, data source එක refresh කරන්න',
      steps: ['SharePoint site එක විවෘත කර (**SharePoint ↗**) `Line` නමින් **Single line of text** column එකක් එක් කරන්න.', 'නැවත Studio හි, **Data** pane › **GembaFindings** › **…** › **Refresh** විවෘත කරන්න.'],
      hints: ['ඔබ refresh කරන තුරු, app එක සම්බන්ධ වූ විට දුටු columns තබා ගනී.', 'App එක දන්නා columns බැලීමට Data pane එකේ GembaFindings expand කරන්න.'],
      success: 'සෑම column වෙනසකින්ම පසු refresh කරන්න, නැත්නම් formulas වලට අලුත් column එක හමු නොවේ.',
    },
    delegation: {
      title: 'ඉක්මන් පරීක්ෂාව: delegation',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['අලුත්ම findings ඇත්තේ list එකේ අගයි.'],
      success: 'මුල සිටම delegate කළ හැකි formulas ලියන්න, එවිට list එක වැඩෙන විටත් app එක වැඩ කරයි.',
      quiz: [
        {
          q: 'GembaFindings හි items 2,140 ක් ඇත. Delegate කළ නොහැකි formula එකක් default ලෙස බලන්නේ items කීයක්ද?',
          options: ['2,140 ම', 'මුල් 500', 'අලුත්ම 500'],
          why: 'Power Apps මුල් items 500 (Settings හි උපරිම 2,000) ආපසු ගෙනැවිත් ඒවා මත වැඩ කරයි. අලුත්ම findings අගින් ඇති නිසා ඒවා මග හැරේ.',
        },
        {
          q: 'SharePoint හට ඔබ වෙනුවෙන් run කළ හැකි (delegate කළ හැකි) filter එක කුමක්ද?',
          options: ['Filter(GembaFindings, Status = "Open" And StartsWith(Area, "Se"))', 'Search(GembaFindings, "cable", "Title")', 'Filter(GembaFindings, "cable" in Title)'],
          why: '=, <, >, And, Or සහ StartsWith SharePoint වෙත delegate කළ හැක. Search සහ in එසේ නොවන නිසා ඒවා දකින්නේ මුල් items 500 පමණි.',
        },
        {
          q: 'Studio delegation ගැටලුවක් පෙන්වන්නේ කෙසේද?',
          options: ['App එක save නොවේ', 'Formula එකේ කහ warning ත්‍රිකෝණයක් සහ නිල් යටි ඉරක්', 'රතු error එකක් සහ app එක නවතී'],
          why: 'Delegation යනු error එකක් නොව warning එකකි: app එක run වේ, නමුත් නිහඬව data මග හරියි. සෑම warning එකක්ම bug එකක් ලෙස සලකන්න.',
        },
      ],
    },
  },
  msgs: PA_MSGS,
};

export default c2;
