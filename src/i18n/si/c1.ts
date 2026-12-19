import type { ModuleSi } from '../course';
import { PA_MSGS } from './pa-msgs';

const c1: ModuleSi = {
  title: 'ආරම්භ කිරීම',
  tagline: 'Power Apps Studio, app එකක් ආරම්භ කරන ක්‍රම, licences සහ app එකක් සැලසුම් කිරීම',
  learn: [
    {
      title: 'Power Apps භාවිත වන්නේ කුමකටද',
      body: [
        'Power Apps මගින් **canvas apps** හැදේ: code නොලියාම browser එකේ, Teams හි සහ phones වල run වන කුඩා ව්‍යාපාරික apps. ඔබ screens සැලසුම් කර, Excel formulas වැනි **Power Fx** formulas ලියයි.',
        'Apps වැඩ කරන්නේ **data** සමඟයි: බොහෝ විට **SharePoint list** එකක්, OneDrive හි Excel, නැත්නම් Dataverse. App එක data පෙන්වන අතර items එක් කරයි, වෙනස් කරයි.',
      ],
      tip: 'මේ පාඨමාලාව මුළුල්ලේම එක app එකක් හදයි: supervisors floor එකේදී findings සටහන් කර, ඒවා close වන තුරු පසුවිපරම් කරන Gemba walk app එකක්.',
    },
    {
      title: 'Power Apps Studio බැල්මකින්',
      body: [
        'ඉහළින් ඇති **command bar** එක: Insert, Add data, New screen, Theme, Settings, App checker, Preview, Save, Publish සහ Share.',
        'ඊට යටින් ඇති **formula bar** එක: වම් පැත්තෙන් property එකක් (Text, Items, OnSelect…) තෝරා එහි formula එක type කරන්න.',
        'වම් පැත්තේ **Tree view** එක: app එක, එහි screens සහ සෑම control එකක්ම. **Insert**, **Data** සහ **Variables** panes ද එහි ඇත.',
        'මැද **canvas** එක: ඔබ හදන screen එක. දකුණු පැත්තේ, select කළ දෙයෙහි **properties pane** එක.',
      ],
      keys: ['Preview: app එක play කරන්න', 'Preview එක වසන්න', 'හදන අතරතුර control එකක් භාවිත කරන්න (button එකක් tap කිරීම, row එකක් තේරීම)', 'Save'],
    },
    {
      title: 'App එකක් ආරම්භ කරන ක්‍රම',
      table: {
        head: ['ආරම්භ කරන්නේ', 'ඔබට ලැබෙන්නේ', 'හොඳ වන්නේ'],
        rows: [
          ['Data (SharePoint list එකක්)', 'භාවිතයට සූදානම් browse, detail සහ edit screens', 'ඉගෙනීමට, මිනිත්තුවකින් වැඩ කරන app එකක්'],
          ['Blank canvas', 'එක් හිස් screen එකක්', 'Design එක සම්පූර්ණයෙන් ඔබේ පාලනයට'],
          ['Copilot', 'විස්තරයකින් හැදූ app එකක්', 'පරීක්ෂා කර නිවැරදි කිරීමට ඉක්මන් මුල් draft එකක්'],
          ['Template', 'නිම කළ sample app එකක්', 'අදහස් සහ රටා'],
        ],
      },
      tip: 'Floor එකේ ඇවිදින අයට phone layout ගැළපේ; මේසයකට හෝ බිත්ති screen එකකට tablet layout ගැළපේ. මේ app එක phone app එකකි.',
    },
    {
      title: 'Licences',
      body: [
        '**Standard connectors** (SharePoint, OneDrive හි Excel, Office 365 Users, Outlook) **Microsoft 365** සමඟ ඇතුළත් වේ.',
        '**Premium connectors** (SQL Server, Dataverse සහ තවත් බොහොමයක්) සඳහා **Power Apps Premium** අවශ්‍යයි. එක් premium connector එකක් **මුළු app එකම**, එය භාවිත කරන **සැමට** premium කරයි.',
      ],
    },
    {
      title: 'හදන්න පෙර සැලසුම් කරන්න',
      body: [
        '**කවුද, කොහේද?** Floor එකේ, phone එකකින්, අත්වැසුම් දමාගෙන සිටින supervisors: විශාල buttons, වචන ස්වල්පයක්.',
        '**එක් කාර්යයක්.** “Gemba walk finding එකක් සටහන් කර, එය close වන තුරු පසුවිපරම් කිරීම.”',
        '**මොන data ද?** Title, area, severity, audit date, owner, due date සහ status.',
        '**මොන screens ද?** Findings browse කිරීම, එකක් බැලීම, එකක් එක් කිරීම හෝ edit කිරීම. මුලින්ම ඒවා sketch කරන්න.',
      ],
    },
  ],
  tasks: {
    tree: {
      title: 'Tree view එකේ gallery එක සොයන්න',
      steps: ['මේ app එක GembaFindings list එකෙන් හැදූවකි. **Tree view** එකේ **BrowseScreen1** expand කරන්න.', '**BrowseGallery1** select කිරීමට එය click කරන්න.'],
      hints: ['Tree view යනු වම් පැත්තේ පළමු pane එකයි.', 'Screen එකක controls බැලීමට එය අසල ඇති ඊතලය click කරන්න.'],
      success: 'Tree view එක සෑම screen එකක්ම සහ control එකක්ම පෙන්වයි. එකක් select කළ විට එහි properties පෙන්වයි.',
    },
    items: {
      title: 'Gallery එකේ Items formula එක කියවන්න',
      steps: ['**BrowseGallery1** select කර ඇති විට, formula bar එකේ වම් පැත්තේ property box එකෙන් **Items** තෝරන්න.', 'Formula එක කියවා ප්‍රශ්නයට පිළිතුරු දෙන්න.'],
      hints: ['Items යනු gallery එකේ default property එක නිසා එය දැනටමත් පෙන්වනවා විය හැක.', 'SortByColumns මුලින් table එකත්, ඉන්පසු quotes තුළ column name එකකුත් ගනී.'],
      success: 'Gallery එක පෙන්වන rows තීරණය කරන්නේ Items ය: මෙහි search box එක අනුව filter කර Title අනුව sort කර ඇත.',
      quiz: [
        {
          q: 'BrowseGallery1 හි Items formula එක බලන්න. Findings sort කරන්නේ කුමන column එකෙන්ද?',
          options: ['AuditDate', 'Title', 'ID'],
          why: 'SortByColumns(…, "Title", …) මගින් Title අනුව sort කරයි. හැදූ app එක A සිට Z දක්වා sort කරන අතර, sort icon එක SortDescending1 variable එක මගින් එය පෙරළයි.',
        },
      ],
    },
    preview: {
      title: 'App එක play කරන්න',
      steps: ['[[F5]] ඔබන්න, නැත්නම් command bar එකේ **Preview** (▶) click කරන්න.', 'Finding එකක විස්තර විවෘත කිරීමට එය tap කරන්න.', 'Preview එක වසා දැමීමට [[Esc]] ඔබන්න.'],
      hints: ['Gallery එකේ finding එකක row එක tap කරන්න.', 'Esc, නැත්නම් කෙළවරේ ඇති ×, preview එක වසයි.'],
      success: 'Preview මගින් users දකින ආකාරයටම app එක run වේ. හදන අතරතුර එය නිතර භාවිත කරන්න.',
    },
    header: {
      title: 'Header text එක වෙනස් කරන්න',
      steps: ['BrowseScreen1 හි ඉහළින් ඇති label එක වන **LblAppName1** select කරන්න.', 'එහි **Text** එක `"Gemba findings"` ලෙස සකසන්න: formula bar එකෙන්, නැත්නම් properties pane එකෙන්.'],
      hints: ['Canvas එකේ හෝ tree view එකේ label එක click කරන්න.', 'Formula එකක text, double quotes තුළ යයි.'],
      success: 'සෑම control එකකම පෙනුම properties වලින් එන අතර, සෑම property එකක්ම formula එකකි.',
    },
    save: {
      title: 'App එක Gemba findings ලෙස save කරන්න',
      steps: ['[[Ctrl + S]] ඔබන්න, නැත්නම් **Save** click කරන්න.', 'එය `Gemba findings` ලෙස නම් කර **Save** click කරන්න.'],
      hints: ['පළමු save එකේදී නමක් අසයි.', 'වෙනත් නමකින් save කළා නම්, Settings හි එය වෙනස් කර නැවත save කරන්න.'],
      success: 'Save කළා. Save කිරීමෙන් ඔබට පමණක් පෙනෙන version එකක් තබා ගනී; publish කිරීම පසුවයි.',
    },
    licences: {
      title: 'ඉක්මන් පරීක්ෂාව: licences',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Standard connectors Microsoft 365 සමඟ එයි; premium ඒවා එසේ නොවේ.'],
      success: 'හැකි තාක් standard connectors භාවිත කරන්න, එවිට සැමට app එක භාවිත කළ හැක.',
      quiz: [
        {
          q: 'ඔබේ app එක SharePoint list එකක් සහ Office 365 Outlook භාවිත කරයි. එහි users හට අවශ්‍ය licence එක කුමක්ද?',
          options: ['සැමට Power Apps Premium', 'අමතර කිසිවක් නැත: Microsoft 365 හි standard connectors ඇතුළත්', 'Maker හට පමණක් Premium'],
          why: 'SharePoint, Outlook සහ Office 365 Users යනු Microsoft 365 සමඟ ඇතුළත් standard connectors ය.',
        },
        {
          q: 'ඔබ එම app එකට SQL Server table එකක් එක් කරයි. වෙනස් වන්නේ කුමක්ද?',
          options: ['කිසිවක් නැත', 'ඔබට පමණක් Premium අවශ්‍යයි', 'මුළු app එකම premium වේ: සෑම user කෙනෙකුටම Premium licence එකක් අවශ්‍යයි'],
          why: 'එක් premium connector එකක් (SQL, Dataverse…) මුළු app එකම, එය භාවිත කරන සැමට premium කරයි.',
        },
      ],
    },
    plan: {
      title: 'ඉක්මන් පරීක්ෂාව: app එක සැලසුම් කරන්න',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Floor එකේ සිටින supervisor ගැන සිතන්න.'],
      success: 'කවුද, එක් කාර්යයක්, data, screens තුනක්: මේ පාඨමාලාවේ ඉතිරි කොටස සඳහා සැලැස්ම.',
      quiz: [
        {
          q: 'App එකක් සැලසුම් කරන විට මුලින්ම එන්නේ කුමක්ද?',
          options: ['Theme එකක් සහ වර්ණ තෝරා ගැනීම', 'එය භාවිත කරන්නේ කවුද, කොහේද, සහ එය කරන එක් කාර්යය', 'අවශ්‍ය විය හැකි සෑම data source එකක්ම එක් කිරීම'],
          why: 'මුලින් කවුද, කොහේද සහ එක් කාර්යය; ඉන්පසු data; ඉන්පසු screens. එක් වැඩක් හොඳින් කරන කුඩා app එකක් භාවිත වේ.',
        },
        {
          q: 'සරල data app එකකට අවශ්‍ය screens තුන මොනවාද?',
          options: ['Browse, detail සහ edit', 'Home, settings සහ help', 'Login, browse සහ report'],
          why: 'List එක browse කිරීම, එක් item එකක් බැලීම, එක් item එකක් එක් කිරීම හෝ edit කිරීම. හදන්න පෙර ඒවා කඩදාසියක sketch කරන්න.',
        },
      ],
    },
  },
  msgs: PA_MSGS,
};

export default c1;
