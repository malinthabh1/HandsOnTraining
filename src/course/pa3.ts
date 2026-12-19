import { buildApp, checkForm, checkGallery, checkNavigate, checkNewButton, checkSaveButton, checkScreens, checkSeverityBar, checkSubtitle } from './paData';
import { quizCheck, type PaModule, type QuizQuestion } from './types';

const CONTROLS: QuizQuestion[] = [
  {
    q: 'In a gallery’s template, what does ThisItem mean?',
    options: ['The first item in the list', 'The item in the row being drawn', 'The item the user tapped'],
    answer: 1,
    why: 'The template is drawn once per row, and ThisItem is that row’s item. The tapped item is galFindings.Selected.',
  },
  {
    q: 'Which formula reads what someone typed in the text input txtSearch?',
    options: ['txtSearch.Value', 'txtSearch.Items', 'txtSearch.Selected'],
    answer: 0,
    why: 'Modern text inputs use .Value. Classic ones use .Text: you’ll meet both in older apps.',
  },
  {
    q: 'What does SubmitForm(frmFinding) do?',
    options: ['Clears the form', 'Checks the form’s fields and saves them to its data source', 'Moves to the next screen'],
    answer: 1,
    why: 'SubmitForm checks required fields, saves the item, then runs OnSuccess (or OnFailure).',
  },
];

const pa3: PaModule = {
  id: 'c3',
  num: 3,
  app: 'pa',
  course: 'pa',
  title: 'Screens & controls',
  tagline: 'Browse, detail and edit screens; galleries, forms, buttons and navigation',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Three screens',
      body: [
        '**scrBrowse** lists the findings in a gallery, with search and a + New button.',
        '**scrDetail** shows one finding, with Edit and Back.',
        '**scrEdit** has a form to add or change a finding, with Save and Cancel.',
        'Move between them with `Navigate(scrDetail, ScreenTransition.Fade)` and go back with `Back()`, in a control’s **OnSelect**.',
      ],
      tip: 'The first screen in the tree view is the one the app opens on.',
    },
    {
      title: 'The controls you need',
      table: {
        head: ['Control', 'Use it to', 'Key properties'],
        rows: [
          ['Text label', 'Show text', 'Text'],
          ['Text input', 'Type text in', 'Value (classic: Text), Placeholder'],
          ['Button, Icon', 'Do something when tapped', 'OnSelect'],
          ['Vertical gallery', 'Show a list of items', 'Items, Selected, TemplateSize'],
          ['Edit form', 'View, add or edit one item', 'DataSource, Item, OnSuccess'],
          ['Drop down, Date picker', 'Pick a value', 'Items, Selected; SelectedDate'],
        ],
      },
    },
    {
      title: 'Galleries',
      body: [
        '**Items** is the table the gallery shows, such as `GembaFindings`.',
        'The first row is the **template**: design it once and every row follows. Inside it, `ThisItem` is that row’s item.',
        'A subtitle: `ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")`. A severity bar: a rectangle with Fill `If(ThisItem.Severity >= 4, Color.Red, Color.Green)`.',
        'The row someone tapped is `galFindings.Selected`.',
      ],
      tip: 'Select the gallery (or a control in its template) before you insert, and the new control goes into the template.',
    },
    {
      title: 'Forms',
      body: [
        'Set the form’s **DataSource** to `GembaFindings` and its **Item** to `galFindings.Selected`. **Edit fields** picks which columns it shows.',
        '**+ New**: `NewForm(frmFinding); Navigate(scrEdit)`. **Edit**: `EditForm(frmFinding); Navigate(scrEdit)`.',
        '**Save**: `SubmitForm(frmFinding)`. Then the form’s **OnSuccess**: `Notify("Saved", NotificationType.Success); Back()`.',
      ],
    },
    {
      title: 'Layout that works on the floor',
      body: [
        'Big touch targets (at least 44 px), large text, high contrast, and few controls per screen.',
        'Use a **theme** for colours instead of setting each control. Give icons an **AccessibleLabel**, so screen readers can say what they do.',
      ],
    },
  ],
  tasks: [
    {
      id: 'screens',
      title: 'Make the three screens',
      steps: ['In the tree view, double-click **Screen1** and rename it `scrBrowse`.', 'Click **New screen › Blank** twice, and rename the new screens `scrDetail` and `scrEdit`.'],
      hints: ['Or use … › Rename next to a screen.', 'Names: scr, then what the screen is for. No spaces.'],
      success: 'Three screens with clear names. Formulas will refer to them by name.',
      check: ({ app }) => checkScreens(app),
    },
    {
      id: 'gallery',
      title: 'Add the findings gallery',
      steps: ['Select **scrBrowse**, then **Insert › Vertical gallery**.', 'In the properties pane, set **Data source** to **GembaFindings** (or set **Items** to `GembaFindings`).', 'Rename the gallery `galFindings`.'],
      hints: ['The new gallery says it has no data until you set Items.', 'Rename in the tree view: double-click the name.'],
      success: 'The gallery shows the findings: one row per item, drawn from the template.',
      check: ({ app }) => checkGallery(app),
    },
    {
      id: 'subtitle',
      title: 'Show the area and due date in each row',
      steps: ['Select the gallery’s **subtitle label** (the second label in the first row).', 'Set its **Text** to `ThisItem.Area & ", due " & Text(ThisItem.DueDate, "d mmm")`.'],
      hints: ['& joins text.', 'Text(date, "d mmm") shows 10 Dec.'],
      success: 'Every row now says where the finding is and when it’s due.',
      check: ({ app }) => checkSubtitle(app),
    },
    {
      id: 'bar',
      title: 'Add a severity bar',
      steps: ['Select a control in the gallery’s first row, then **Insert › Rectangle**: it goes into the template, at the left edge.', 'Set the rectangle’s **Fill** to `If(ThisItem.Severity >= 4, Color.Red, Color.Green)`.'],
      hints: ['If(condition, value if true, value if false).', 'Severity 4 and 5 are serious.'],
      success: 'Serious findings stand out in red at a glance.',
      check: ({ app }) => checkSeverityBar(app),
    },
    {
      id: 'navigate',
      title: 'Open a finding, and go back',
      steps: ['Set **galFindings.OnSelect** to `Navigate(scrDetail, ScreenTransition.Fade)`.', 'On **scrDetail**, insert an **Icon** (or a button) and set its **OnSelect** to `Back()`. Give the icon an **Icon** of ArrowLeft.'],
      hints: ['OnSelect runs when the control is tapped.', 'Alt + click the gallery to try it while you build.'],
      success: 'Tap a finding and the detail screen opens; Back returns to the list.',
      check: ({ app }) => checkNavigate(app),
    },
    {
      id: 'form',
      title: 'Add the edit form',
      steps: ['On **scrEdit**, **Insert › Edit form**.', 'Set its **Data source** to **GembaFindings** and its **Item** to `galFindings.Selected`.', 'Rename it `frmFinding`.'],
      hints: ['Picking the data source adds a field for each column; Edit fields changes them.', 'Item is the record the form shows.'],
      success: 'The form shows the tapped finding, ready to edit.',
      check: ({ app }) => checkForm(app),
    },
    {
      id: 'new',
      title: 'Add a + New button',
      steps: ['On **scrBrowse**, **Insert › Button** and set its Text to `"+ New"`.', 'Set its **OnSelect** to `NewForm(frmFinding); Navigate(scrEdit)`.'],
      hints: ['; runs one formula after the other.', 'NewForm empties the form for a new item.'],
      success: '+ New opens an empty form for a new finding.',
      check: ({ app }) => checkNewButton(app),
    },
    {
      id: 'save',
      title: 'Save the form, then say so',
      steps: ['On **scrEdit**, add a **Save** button with **OnSelect** `SubmitForm(frmFinding)`.', 'Select **frmFinding** and set its **OnSuccess** to `Notify("Saved", NotificationType.Success); Back()`.'],
      hints: ['OnSuccess is on the form, not the button.', 'Try it: preview, + New, type a title, Save.'],
      success: 'Save stores the finding, shows a green message and goes back.',
      check: ({ app }) => checkSaveButton(app),
    },
    {
      id: 'quiz',
      title: 'Quick check: controls',
      steps: ['Answer the three questions.'],
      hints: ['ThisItem is used inside a gallery’s template.'],
      success: 'Browse, detail and edit: the shape of most data apps.',
      quiz: CONTROLS,
      check: ({ answers }) => quizCheck('quiz', CONTROLS, answers),
    },
  ],
  build: () => buildApp('blank'),
};

export default pa3;
