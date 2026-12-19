import { buildApp, checkCloseButton, checkCount, checkGalleryFilter, checkValidation, checkWelcome, ctrlsOn, fail, ok, Try } from './paData';
import { isEnum, toBool } from '../pa/fx';
import type { PaApp } from '../pa/model';
import { quizCheck, type CheckResult, type PaModule, type QuizQuestion } from './types';

const VARS: QuizQuestion[] = [
  {
    q: 'You need a value on one screen only, such as whether the help box is showing. Which do you use?',
    options: ['Set(varHelp, true)', 'UpdateContext({ locHelp: true })', 'ClearCollect(colHelp, true)'],
    answer: 1,
    why: 'UpdateContext makes a context variable for one screen. Set makes a global variable for the whole app; ClearCollect makes a table (a collection).',
  },
  {
    q: 'To mark the tapped finding as Closed from a button, without a form, you use:',
    options: ['SubmitForm(frmDetail)', 'Patch(GembaFindings, galFindings.Selected, { Status: "Closed" })', 'Set(Status, "Closed")'],
    answer: 1,
    why: 'Patch changes one item directly. SubmitForm saves a form’s fields; Set only changes a variable in the app.',
  },
  {
    q: 'Why not load the whole list into a collection with ClearCollect in OnStart?',
    options: ['Collections can’t be shown in galleries', 'It only loads the first 500 items, slows the start, and the copy goes out of date', 'It’s fine for any size'],
    answer: 1,
    why: 'ClearCollect from SharePoint isn’t delegable: it copies the first 500 items, every time the app starts, and the copy goes stale.',
  },
];

/** A tappable on scrBrowse runs UpdateContext, and a control there appears when it does. */
function checkHelp(a: PaApp): CheckResult {
  const tap = ctrlsOn(a, 'scrBrowse').find((c) => /UpdateContext/.test(c.props.OnSelect ?? '') && c.type !== 'gallery');
  if (!tap) return fail('Add an icon (Information) on scrBrowse with OnSelect `UpdateContext({ showHelp: true })`.');
  const shown = ctrlsOn(a, 'scrBrowse').filter((c) => c.props.Visible?.trim() && c.props.Visible.trim() !== 'true');
  if (!shown.length) return fail('Add a label with the help text, and set its Visible to `showHelp`.');
  const t = new Try(a);
  const vis = (n: string) => {
    const v = t.val(n, 'Visible');
    try {
      return !(v instanceof Error) && toBool(v);
    } catch {
      return false;
    }
  };
  const before = shown.filter((c) => !vis(c.name));
  if (!before.length) return fail(`${shown[0].name} shows before anyone taps ${tap.name}. Its Visible should be \`showHelp\`, which is blank (false) at first.`);
  const e = t.tap(tap.name);
  if (e) return fail(`${tap.name}.OnSelect: ${e}`);
  if (!before.some((c) => vis(c.name))) return fail(`Tapping ${tap.name} should show the help label: set the label’s Visible to the variable that UpdateContext sets.`);
  return ok;
}

/** Save is greyed out until the form is valid. */
function checkDisabled(a: PaApp): CheckResult {
  const save = ctrlsOn(a, 'scrEdit').find((c) => /SubmitForm/.test(c.props.OnSelect ?? ''));
  if (!save) return fail('The Save button on scrEdit needs `SubmitForm(frmFinding)` in its OnSelect.');
  if (!save.props.DisplayMode?.trim() || save.props.DisplayMode.trim() === 'DisplayMode.Edit') return fail(`Set ${save.name}.DisplayMode to \`If(frmFinding.Valid, DisplayMode.Edit, DisplayMode.Disabled)\`.`);
  const t = new Try(a);
  t.rt.forms.frmFinding = 'new';
  t.refresh();
  const mode = () => {
    const v = t.val(save.name, 'DisplayMode');
    return isEnum(v instanceof Error ? null : v, 'DisplayMode') ? (v as { v: string }).v : '';
  };
  if (mode() !== 'Disabled') return fail(`With an empty title, ${save.name} should be disabled: \`If(frmFinding.Valid, DisplayMode.Edit, DisplayMode.Disabled)\`.`);
  t.type('txtTitle', 'Oil on the floor');
  if (mode() !== 'Edit') return fail(`With a title typed, ${save.name} should be enabled again.`);
  return ok;
}

const pa4: PaModule = {
  id: 'c4',
  num: 4,
  app: 'pa',
  course: 'pa',
  title: 'Power Fx',
  tagline: 'Formulas: filter and sort, Patch, variables and checks before saving',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Formulas everywhere',
      body: [
        '**Data properties** (Text, Items, Fill, Visible) hold a formula that gives a value, and update by themselves, like Excel cells: `"Hello, " & User().FullName`.',
        '**Behaviour properties** (OnSelect, OnSuccess, OnStart) run actions when something happens: `Navigate(scrEdit)`, `SubmitForm(frmFinding)`.',
        'Separate several actions with `;`. Comments start with `//`.',
      ],
    },
    {
      title: 'Filter, sort, look up',
      body: [
        'The gallery’s Items, filtered by the drop-down and the search box, soonest due first:',
        '`SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)`',
        'Every part is delegable, so it works on all 2,140 findings. `LookUp(GembaFindings, ID = 2133)` finds one item.',
        'Count what the gallery shows with `CountRows(galFindings.AllItems)`: counting the whole list isn’t delegable.',
      ],
    },
    {
      title: 'Saving: SubmitForm or Patch',
      table: {
        head: ['Use', 'When', 'Example'],
        rows: [
          ['SubmitForm', 'Saving a form', 'SubmitForm(frmFinding)'],
          ['Patch', 'Changing an item from a button', 'Patch(GembaFindings, galFindings.Selected, { Status: "Closed" })'],
          ['Patch + Defaults', 'Adding an item without a form', 'Patch(GembaFindings, Defaults(GembaFindings), { Title: "…" })'],
        ],
      },
    },
    {
      title: 'Variables',
      table: {
        head: ['Kind', 'Make it with', 'Lives'],
        rows: [
          ['Global variable', 'Set(varUser, User())', 'The whole app'],
          ['Context variable', 'UpdateContext({ locHelp: true })', 'One screen'],
          ['Collection', 'ClearCollect(colAreas, …)', 'A table in the app'],
          ['Named formula', 'App.Formulas: fxToday = Today();', 'Always up to date'],
        ],
      },
      tip: 'Don’t copy the whole list into a collection: it only gets the first 500 items, and goes out of date.',
    },
    {
      title: 'Check before you save',
      body: [
        'Save button: `If(IsBlank(txtTitle.Value), Notify("Enter a title", NotificationType.Error), SubmitForm(frmFinding))`.',
        'Or grey it out until the form is complete: DisplayMode `If(frmFinding.Valid, DisplayMode.Edit, DisplayMode.Disabled)`.',
      ],
    },
  ],
  tasks: [
    {
      id: 'welcome',
      title: 'Greet the user',
      steps: ['On **scrBrowse**, insert a **Text label**.', 'Set its **Text** to `"Hello, " & User().FullName`.'],
      hints: ['User() gives the signed-in person: FullName, Email.', 'Text in quotes, then & to join.'],
      success: 'Data properties update by themselves, like Excel cells.',
      check: ({ app }) => checkWelcome(app),
    },
    {
      id: 'filter',
      title: 'Filter and sort the gallery',
      steps: [
        'Select **galFindings** and set its **Items** to:',
        '`SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)`',
        'Check there’s no yellow delegation warning in the formula bar.',
      ],
      hints: ['Filter takes the table, then conditions separated by commas.', 'Preview and try the drop-down and the search box.'],
      success: 'Delegable all the way: SharePoint filters and sorts, so the newest findings show too.',
      check: ({ app }) => checkGalleryFilter(app),
    },
    {
      id: 'count',
      title: 'Count what the gallery shows',
      steps: ['On **scrBrowse**, insert a **Text label** and rename it `lblCount`.', 'Set its **Text** to `CountRows(galFindings.AllItems) & " open"`.'],
      hints: ['AllItems is the rows the gallery has, after the filter.', 'CountRows(GembaFindings) would count only the first 500 items.'],
      success: 'The count follows the filter, with no delegation warning.',
      check: ({ app }) => checkCount(app),
    },
    {
      id: 'close',
      title: 'Close a finding with Patch',
      steps: ['On **scrDetail**, insert a **Button** with Text `"Close finding"`.', 'Set its **OnSelect** to `Patch(GembaFindings, galFindings.Selected, { Status: "Closed" }); Back()`.'],
      hints: ['Patch(source, record to change, { the changes }).', 'Alt + click it, or preview, to try it.'],
      success: 'One tap closes the finding: no form needed.',
      check: ({ app }) => checkCloseButton(app),
    },
    {
      id: 'help',
      title: 'A help box with a context variable',
      steps: [
        'On **scrBrowse**, insert an **Icon** (Icon: Information) with **OnSelect** `UpdateContext({ showHelp: true })`.',
        'Insert a **Text label** with help text, such as `"Tap a finding to open it"`, and set its **Visible** to `showHelp`.',
      ],
      hints: ['A context variable is blank (false) until UpdateContext sets it.', 'To hide it again, give the label OnSelect `UpdateContext({ showHelp: false })`.'],
      success: 'Context variables are perfect for things that show and hide on one screen.',
      check: ({ app }) => checkHelp(app),
    },
    {
      id: 'validate',
      title: 'Check the title before saving',
      steps: ['On **scrEdit**, set the Save button’s **OnSelect** to:', '`If(IsBlank(txtTitle.Value), Notify("Enter a title", NotificationType.Error), SubmitForm(frmFinding))`'],
      hints: ['txtTitle is the Title field’s input in the form (see the tree view, under frmFinding).', 'Try it in Preview: + New, then Save without a title.'],
      success: 'A clear message beats a failed save.',
      check: ({ app }) => checkValidation(app),
    },
    {
      id: 'disable',
      title: 'Grey out Save until the form is complete',
      steps: ['Set the Save button’s **DisplayMode** to `If(frmFinding.Valid, DisplayMode.Edit, DisplayMode.Disabled)`.'],
      hints: ['Pick DisplayMode in the property box of the formula bar.', 'frmFinding.Valid is true when every required field has a value.'],
      success: 'People can see at a glance when the form is ready to save.',
      check: ({ app }) => checkDisabled(app),
    },
    {
      id: 'quiz',
      title: 'Quick check: Power Fx',
      steps: ['Answer the three questions.'],
      hints: ['Context variables live on one screen.'],
      success: 'Filter, Patch, variables and checks: the Power Fx you’ll use every day.',
      quiz: VARS,
      check: ({ answers }) => quizCheck('quiz', VARS, answers),
    },
  ],
  build: () => buildApp('screens'),
};

export default pa4;
