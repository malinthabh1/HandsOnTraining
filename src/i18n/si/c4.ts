import type { ModuleSi } from '../course';
import { PA_MSGS } from './pa-msgs';

const c4: ModuleSi = {
  title: 'Power Fx',
  tagline: 'Formulas: filter සහ sort, Patch, variables සහ save කිරීමට පෙර පරීක්ෂා',
  learn: [
    {
      title: 'සෑම තැනම formulas',
      body: [
        '**Data properties** (Text, Items, Fill, Visible) අගයක් දෙන formula එකක් රඳවා ගන්නා අතර, Excel cells මෙන් තමන්ම update වේ: `"Hello, " & User().FullName`.',
        '**Behaviour properties** (OnSelect, OnSuccess, OnStart) යමක් සිදු වූ විට actions run කරයි: `Navigate(scrEdit)`, `SubmitForm(frmFinding)`.',
        'Actions කිහිපයක් `;` මගින් වෙන් කරන්න. Comments `//` මගින් ආරම්භ වේ.',
      ],
    },
    {
      title: 'Filter, sort, look up',
      body: [
        'Drop-down එක සහ search box එක අනුව filter කර, ළඟම due දිනය මුලින් එන ලෙස gallery එකේ Items:',
        '`SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)`',
        'සෑම කොටසක්ම delegate කළ හැකි නිසා එය findings 2,140 ම මත වැඩ කරයි. `LookUp(GembaFindings, ID = 2133)` මගින් එක් item එකක් සොයයි.',
        'Gallery එක පෙන්වන දේ `CountRows(galFindings.AllItems)` මගින් ගණන් කරන්න: මුළු list එකම ගණන් කිරීම delegate කළ නොහැක.',
      ],
    },
    {
      title: 'Save කිරීම: SubmitForm හෝ Patch',
      table: {
        head: ['භාවිත කරන්න', 'කවදාද', 'උදාහරණය'],
        rows: [
          ['SubmitForm', 'Form එකක් save කරන විට', 'SubmitForm(frmFinding)'],
          ['Patch', 'Button එකකින් item එකක් වෙනස් කරන විට', 'Patch(GembaFindings, galFindings.Selected, { Status: "Closed" })'],
          ['Patch + Defaults', 'Form එකක් නැතිව item එකක් එක් කරන විට', 'Patch(GembaFindings, Defaults(GembaFindings), { Title: "…" })'],
        ],
      },
    },
    {
      title: 'Variables',
      table: {
        head: ['වර්ගය', 'එය හදන්නේ', 'පවතින්නේ'],
        rows: [
          ['Global variable', 'Set(varUser, User())', 'මුළු app එකේම'],
          ['Context variable', 'UpdateContext({ locHelp: true })', 'එක් screen එකක'],
          ['Collection', 'ClearCollect(colAreas, …)', 'App එකේ table එකක් ලෙස'],
          ['Named formula', 'App.Formulas: fxToday = Today();', 'සැමවිටම යාවත්කාලීනව'],
        ],
      },
      tip: 'මුළු list එකම collection එකකට පිටපත් කරන්න එපා: එයට ලැබෙන්නේ මුල් items 500 පමණක් වන අතර, එය යල් පැන යයි.',
    },
    {
      title: 'Save කිරීමට පෙර පරීක්ෂා කරන්න',
      body: [
        'Save button: `If(IsBlank(txtTitle.Value), Notify("Enter a title", NotificationType.Error), SubmitForm(frmFinding))`.',
        'නැත්නම් form එක සම්පූර්ණ වන තුරු එය අළු පාට කරන්න: DisplayMode `If(frmFinding.Valid, DisplayMode.Edit, DisplayMode.Disabled)`.',
      ],
    },
  ],
  tasks: {
    welcome: {
      title: 'User ට ආචාර කරන්න',
      steps: ['**scrBrowse** මත **Text label** එකක් insert කරන්න.', 'එහි **Text** එක `"Hello, " & User().FullName` ලෙස සකසන්න.'],
      hints: ['User() මගින් sign in වී සිටින පුද්ගලයා දෙයි: FullName, Email.', 'Quotes තුළ text, ඉන්පසු එකතු කිරීමට &.'],
      success: 'Data properties, Excel cells මෙන් තමන්ම update වේ.',
    },
    filter: {
      title: 'Gallery එක filter සහ sort කරන්න',
      steps: ['**galFindings** select කර එහි **Items** මෙසේ සකසන්න:', '`SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)`', 'Formula bar එකේ කහ delegation warning එකක් නැති බව පරීක්ෂා කරන්න.'],
      hints: ['Filter මුලින් table එකත්, ඉන්පසු commas මගින් වෙන් කළ conditions ද ගනී.', 'Preview කර drop-down එක සහ search box එක උත්සාහ කරන්න.'],
      success: 'මුළුමනින්ම delegate කළ හැක: SharePoint filter සහ sort කරන නිසා අලුත්ම findings ද පෙන්වයි.',
    },
    count: {
      title: 'Gallery එක පෙන්වන දේ ගණන් කරන්න',
      steps: ['**scrBrowse** මත **Text label** එකක් insert කර එය `lblCount` ලෙස නම් කරන්න.', 'එහි **Text** එක `CountRows(galFindings.AllItems) & " open"` ලෙස සකසන්න.'],
      hints: ['AllItems යනු filter එකෙන් පසු gallery එකේ ඇති rows ය.', 'CountRows(GembaFindings) ගණන් කරන්නේ මුල් items 500 පමණි.'],
      success: 'ගණන filter එක අනුගමනය කරයි, delegation warning එකක් නැතිව.',
    },
    close: {
      title: 'Patch මගින් finding එකක් close කරන්න',
      steps: ['**scrDetail** මත Text `"Close finding"` සහිත **Button** එකක් insert කරන්න.', 'එහි **OnSelect** එක `Patch(GembaFindings, galFindings.Selected, { Status: "Closed" }); Back()` ලෙස සකසන්න.'],
      hints: ['Patch(source, වෙනස් කළ යුතු record එක, { වෙනස්කම් }).', 'උත්සාහ කිරීමට එය Alt + click කරන්න, නැත්නම් preview කරන්න.'],
      success: 'එක් tap එකකින් finding එක close වේ: form එකක් අවශ්‍ය නැත.',
    },
    help: {
      title: 'Context variable එකක් සමඟ help box එකක්',
      steps: ['**scrBrowse** මත **OnSelect** `UpdateContext({ showHelp: true })` සහිත **Icon** එකක් (Icon: Information) insert කරන්න.', '`"Tap a finding to open it"` වැනි help text සහිත **Text label** එකක් insert කර එහි **Visible** එක `showHelp` ලෙස සකසන්න.'],
      hints: ['UpdateContext එය සකසන තුරු context variable එකක් හිස් (false) වේ.', 'එය නැවත සැඟවීමට label එකට OnSelect `UpdateContext({ showHelp: false })` දෙන්න.'],
      success: 'එක් screen එකක පෙන්වන සහ සැඟවෙන දේවල් සඳහා context variables ඉතා හොඳයි.',
    },
    validate: {
      title: 'Save කිරීමට පෙර title එක පරීක්ෂා කරන්න',
      steps: ['**scrEdit** මත Save button එකේ **OnSelect** මෙසේ සකසන්න:', '`If(IsBlank(txtTitle.Value), Notify("Enter a title", NotificationType.Error), SubmitForm(frmFinding))`'],
      hints: ['txtTitle යනු form එකේ Title field එකේ input එකයි (tree view එකේ frmFinding යටතේ බලන්න).', 'Preview හි උත්සාහ කරන්න: + New, ඉන්පසු title එකක් නැතිව Save.'],
      success: 'අසාර්ථක save එකකට වඩා පැහැදිලි message එකක් හොඳයි.',
    },
    disable: {
      title: 'Form එක සම්පූර්ණ වන තුරු Save අළු පාට කරන්න',
      steps: ['Save button එකේ **DisplayMode** එක `If(frmFinding.Valid, DisplayMode.Edit, DisplayMode.Disabled)` ලෙස සකසන්න.'],
      hints: ['Formula bar එකේ property box එකෙන් DisplayMode තෝරන්න.', 'සෑම අනිවාර්ය field එකකටම අගයක් ඇති විට frmFinding.Valid, true වේ.'],
      success: 'Form එක save කිරීමට සූදානම් වූ විට එය එක බැල්මකින් දැකිය හැක.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: Power Fx',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Context variables පවතින්නේ එක් screen එකකයි.'],
      success: 'Filter, Patch, variables සහ පරීක්ෂා: ඔබ දිනපතා භාවිත කරන Power Fx.',
      quiz: [
        {
          q: 'Help box එක පෙන්වනවාද වැනි, එක් screen එකක පමණක් අගයක් අවශ්‍යයි. ඔබ භාවිත කරන්නේ කුමක්ද?',
          options: ['Set(varHelp, true)', 'UpdateContext({ locHelp: true })', 'ClearCollect(colHelp, true)'],
          why: 'UpdateContext එක් screen එකක් සඳහා context variable එකක් හදයි. Set මුළු app එකටම global variable එකක් හදයි; ClearCollect table එකක් (collection එකක්) හදයි.',
        },
        {
          q: 'Form එකක් නැතිව button එකකින් tap කළ finding එක Closed ලෙස සලකුණු කිරීමට ඔබ භාවිත කරන්නේ:',
          options: ['SubmitForm(frmDetail)', 'Patch(GembaFindings, galFindings.Selected, { Status: "Closed" })', 'Set(Status, "Closed")'],
          why: 'Patch එක් item එකක් කෙලින්ම වෙනස් කරයි. SubmitForm form එකක fields save කරයි; Set වෙනස් කරන්නේ app එකේ variable එකක් පමණි.',
        },
        {
          q: 'OnStart හි ClearCollect මගින් මුළු list එකම collection එකකට load නොකරන්නේ ඇයි?',
          options: ['Collections galleries වල පෙන්විය නොහැක', 'එය load කරන්නේ මුල් items 500 පමණි, ආරම්භය මන්දගාමී කරයි, සහ පිටපත යල් පැන යයි', 'ඕනෑම ප්‍රමාණයකට එය හොඳයි'],
          why: 'SharePoint වෙතින් ClearCollect delegate කළ නොහැක: app එක ආරම්භ වන සෑම වරම එය මුල් items 500 පිටපත් කරන අතර, පිටපත පරණ වේ.',
        },
      ],
    },
  },
  msgs: PA_MSGS,
};

export default c4;
