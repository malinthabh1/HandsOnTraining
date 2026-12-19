import type { ModuleSi } from '../course';
import { PA_MSGS } from './pa-msgs';

const c3: ModuleSi = {
  title: 'Screens සහ controls',
  tagline: 'Browse, detail සහ edit screens; galleries, forms, buttons සහ navigation',
  learn: [
    {
      title: 'Screens තුනක්',
      body: [
        '**scrBrowse** search සහ + New button එකක් සමඟ, gallery එකක findings පෙන්වයි.',
        '**scrDetail** Edit සහ Back සමඟ එක් finding එකක් පෙන්වයි.',
        '**scrEdit** හි Save සහ Cancel සමඟ finding එකක් එක් කිරීමට හෝ වෙනස් කිරීමට form එකක් ඇත.',
        'Control එකක **OnSelect** හි `Navigate(scrDetail, ScreenTransition.Fade)` මගින් ඒවා අතර යන්න, `Back()` මගින් ආපසු යන්න.',
      ],
      tip: 'App එක විවෘත වන්නේ tree view එකේ පළමු screen එකෙනි.',
    },
    {
      title: 'ඔබට අවශ්‍ය controls',
      table: {
        head: ['Control', 'එය භාවිත කරන්නේ', 'ප්‍රධාන properties'],
        rows: [
          ['Text label', 'Text පෙන්වීමට', 'Text'],
          ['Text input', 'Text type කිරීමට', 'Value (classic: Text), Placeholder'],
          ['Button, Icon', 'Tap කළ විට යමක් කිරීමට', 'OnSelect'],
          ['Vertical gallery', 'Items ලැයිස්තුවක් පෙන්වීමට', 'Items, Selected, TemplateSize'],
          ['Edit form', 'එක් item එකක් බැලීමට, එක් කිරීමට හෝ edit කිරීමට', 'DataSource, Item, OnSuccess'],
          ['Drop down, Date picker', 'අගයක් තේරීමට', 'Items, Selected; SelectedDate'],
        ],
      },
    },
    {
      title: 'Galleries',
      body: [
        '**Items** යනු gallery එක පෙන්වන table එකයි, උදා. `GembaFindings`.',
        'පළමු row එක **template** එකයි: එය එක් වරක් සැලසුම් කළ විට සෑම row එකක්ම එය අනුගමනය කරයි. එය තුළ `ThisItem` යනු එම row එකේ item එකයි.',
        'Subtitle එකක්: `ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")`. Severity bar එකක්: Fill `If(ThisItem.Severity >= 4, Color.Red, Color.Green)` සහිත rectangle එකක්.',
        'කෙනෙකු tap කළ row එක `galFindings.Selected` වේ.',
      ],
      tip: 'Insert කිරීමට පෙර gallery එක (නැත්නම් එහි template එකේ control එකක්) select කරන්න, එවිට අලුත් control එක template එකට යයි.',
    },
    {
      title: 'Forms',
      body: [
        'Form එකේ **DataSource** එක `GembaFindings` ලෙසත් **Item** එක `galFindings.Selected` ලෙසත් සකසන්න. එය පෙන්වන columns තෝරන්නේ **Edit fields** ය.',
        '**+ New**: `NewForm(frmFinding); Navigate(scrEdit)`. **Edit**: `EditForm(frmFinding); Navigate(scrEdit)`.',
        '**Save**: `SubmitForm(frmFinding)`. ඉන්පසු form එකේ **OnSuccess**: `Notify("Saved", NotificationType.Success); Back()`.',
      ],
    },
    {
      title: 'Floor එකේ වැඩ කරන layout එකක්',
      body: [
        'විශාල touch targets (අවම 44 px), විශාල අකුරු, ඉහළ contrast සහ screen එකකට controls ස්වල්පයක්.',
        'එක් එක් control එක සැකසීම වෙනුවට වර්ණ සඳහා **theme** එකක් භාවිත කරන්න. Icons වලට **AccessibleLabel** එකක් දෙන්න, එවිට screen readers හට ඒවා කරන දේ කිව හැක.',
      ],
    },
  ],
  tasks: {
    screens: {
      title: 'Screens තුන හදන්න',
      steps: ['Tree view එකේ **Screen1** double-click කර එය `scrBrowse` ලෙස නම් කරන්න.', '**New screen › Blank** දෙවරක් click කර, අලුත් screens `scrDetail` සහ `scrEdit` ලෙස නම් කරන්න.'],
      hints: ['නැත්නම් screen එකක් අසල ඇති … › Rename භාවිත කරන්න.', 'නම්: scr, ඉන්පසු screen එක කුමකටද යන්න. හිස් තැන් නැත.'],
      success: 'පැහැදිලි නම් සහිත screens තුනක්. Formulas ඒවාට නමින් යොමු වේ.',
    },
    gallery: {
      title: 'Findings gallery එක එක් කරන්න',
      steps: ['**scrBrowse** select කර, ඉන්පසු **Insert › Vertical gallery**.', 'Properties pane එකේ **Data source** එක **GembaFindings** ලෙස සකසන්න (නැත්නම් **Items**, `GembaFindings` ලෙස සකසන්න).', 'Gallery එක `galFindings` ලෙස නම් කරන්න.'],
      hints: ['ඔබ Items සකසන තුරු අලුත් gallery එකේ data නැති බව කියයි.', 'Tree view එකේ නම වෙනස් කරන්න: නම double-click කරන්න.'],
      success: 'Gallery එක findings පෙන්වයි: template එකෙන් අඳින, item එකකට row එක බැගින්.',
    },
    subtitle: {
      title: 'සෑම row එකකම area සහ due date පෙන්වන්න',
      steps: ['Gallery එකේ **subtitle label** එක (පළමු row එකේ දෙවන label එක) select කරන්න.', 'එහි **Text** එක `ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")` ලෙස සකසන්න.'],
      hints: ['& මගින් text එකතු කරයි.', 'Text(date, "d mmm") මගින් 10 Dec පෙන්වයි.'],
      success: 'සෑම row එකක්ම දැන් finding එක ඇත්තේ කොහේද සහ එය due වන්නේ කවදාද යන්න කියයි.',
    },
    bar: {
      title: 'Severity bar එකක් එක් කරන්න',
      steps: ['Gallery එකේ පළමු row එකේ control එකක් select කර, ඉන්පසු **Insert › Rectangle**: එය වම් කෙළවරේ template එකට යයි.', 'Rectangle එකේ **Fill** එක `If(ThisItem.Severity >= 4, Color.Red, Color.Green)` ලෙස සකසන්න.'],
      hints: ['If(condition, true නම් අගය, false නම් අගය).', 'Severity 4 සහ 5 බරපතලයි.'],
      success: 'බරපතල findings එක බැල්මකින් රතු පාටින් කැපී පෙනේ.',
    },
    navigate: {
      title: 'Finding එකක් විවෘත කර, ආපසු යන්න',
      steps: ['**galFindings.OnSelect**, `Navigate(scrDetail, ScreenTransition.Fade)` ලෙස සකසන්න.', '**scrDetail** මත **Icon** එකක් (නැත්නම් button එකක්) insert කර එහි **OnSelect** එක `Back()` ලෙස සකසන්න. Icon එකට ArrowLeft **Icon** එකක් දෙන්න.'],
      hints: ['Control එක tap කළ විට OnSelect run වේ.', 'හදන අතරතුර උත්සාහ කිරීමට gallery එක Alt + click කරන්න.'],
      success: 'Finding එකක් tap කළ විට detail screen එක විවෘත වේ; Back මගින් list එකට ආපසු යයි.',
    },
    form: {
      title: 'Edit form එක එක් කරන්න',
      steps: ['**scrEdit** මත **Insert › Edit form**.', 'එහි **Data source** එක **GembaFindings** ලෙසත් **Item** එක `galFindings.Selected` ලෙසත් සකසන්න.', 'එය `frmFinding` ලෙස නම් කරන්න.'],
      hints: ['Data source එක තේරූ විට සෑම column එකකටම field එකක් එක් වේ; Edit fields මගින් ඒවා වෙනස් කරයි.', 'Item යනු form එක පෙන්වන record එකයි.'],
      success: 'Form එක tap කළ finding එක, edit කිරීමට සූදානම්ව පෙන්වයි.',
    },
    new: {
      title: '+ New button එකක් එක් කරන්න',
      steps: ['**scrBrowse** මත **Insert › Button** කර එහි Text එක `"+ New"` ලෙස සකසන්න.', 'එහි **OnSelect** එක `NewForm(frmFinding); Navigate(scrEdit)` ලෙස සකසන්න.'],
      hints: ['; මගින් formulas එකින් එක run කරයි.', 'NewForm මගින් අලුත් item එකක් සඳහා form එක හිස් කරයි.'],
      success: '+ New මගින් අලුත් finding එකක් සඳහා හිස් form එකක් විවෘත කරයි.',
    },
    save: {
      title: 'Form එක save කර, ඒ බව කියන්න',
      steps: ['**scrEdit** මත **OnSelect** `SubmitForm(frmFinding)` සහිත **Save** button එකක් එක් කරන්න.', '**frmFinding** select කර එහි **OnSuccess** එක `Notify("Saved", NotificationType.Success); Back()` ලෙස සකසන්න.'],
      hints: ['OnSuccess ඇත්තේ button එකේ නොව form එකේය.', 'උත්සාහ කරන්න: preview, + New, title එකක් type කරන්න, Save.'],
      success: 'Save මගින් finding එක ගබඩා කර, කොළ පාට message එකක් පෙන්වා ආපසු යයි.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: controls',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['ThisItem භාවිත වන්නේ gallery එකක template එක තුළයි.'],
      success: 'Browse, detail සහ edit: බොහෝ data apps වල හැඩය.',
      quiz: [
        {
          q: 'Gallery එකක template එකේ ThisItem යනු කුමක්ද?',
          options: ['List එකේ පළමු item එක', 'අඳිමින් පවතින row එකේ item එක', 'User tap කළ item එක'],
          why: 'Template එක row එකකට එක් වරක් අඳින අතර, ThisItem යනු එම row එකේ item එකයි. Tap කළ item එක galFindings.Selected වේ.',
        },
        {
          q: 'txtSearch text input එකේ කෙනෙකු type කළ දේ කියවන formula එක කුමක්ද?',
          options: ['txtSearch.Value', 'txtSearch.Items', 'txtSearch.Selected'],
          why: 'Modern text inputs .Value භාවිත කරයි. Classic ඒවා .Text භාවිත කරයි: පැරණි apps වල ඔබට දෙකම හමු වේ.',
        },
        {
          q: 'SubmitForm(frmFinding) කරන්නේ කුමක්ද?',
          options: ['Form එක හිස් කරයි', 'Form එකේ fields පරීක්ෂා කර ඒවා එහි data source එකට save කරයි', 'ඊළඟ screen එකට යයි'],
          why: 'SubmitForm අනිවාර්ය fields පරීක්ෂා කර, item එක save කර, ඉන්පසු OnSuccess (නැත්නම් OnFailure) run කරයි.',
        },
      ],
    },
  },
  msgs: PA_MSGS,
};

export default c3;
