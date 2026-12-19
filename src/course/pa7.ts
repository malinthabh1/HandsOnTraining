import {
  all,
  buildApp,
  checkClean,
  checkConnected,
  checkDescribed,
  checkForm,
  checkGallery,
  checkGalleryFilter,
  checkListAccess,
  checkListCols,
  checkNames,
  checkNavigate,
  checkNewButton,
  checkPublished,
  checkSaveButton,
  checkScreens,
  checkShared,
  COOWNER,
  GROUP,
} from './paData';
import type { PaModule } from './types';

const pa7: PaModule = {
  id: 'c7',
  num: 7,
  app: 'pa',
  course: 'pa',
  title: 'Final project',
  tagline: 'Build the Gemba walk app from the list to sharing, on your own',
  minutes: 45,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'Build the Gemba walk app from a half-set-up list and a blank app, using everything from this course.',
        'Each task is a line of the checklist below. They tick themselves off as you go, in any order.',
      ],
    },
    {
      title: 'Checklist',
      table: {
        head: ['Step', 'Done when'],
        rows: [
          ['Plan', 'One task, the users, three screens'],
          ['Data', 'A list with Text, Number and Date columns only, connected to the app'],
          ['Screens', 'scrBrowse with galFindings, scrDetail, scrEdit with frmFinding'],
          ['Flow', 'Open a finding and go back; + New; Save with a message'],
          ['Formulas', 'A delegable filter and sort; SubmitForm with feedback'],
          ['Quality', 'App checker clear; every control named'],
          ['Ship', 'Description, published, shared with a group, a co-owner, the list shared too'],
        ],
      },
      tip: 'Stuck? Every step is covered in modules 2 to 6, and each task’s hints say where.',
    },
  ],
  tasks: [
    {
      id: 'list',
      title: 'Set up the list',
      steps: ['In SharePoint, delete **Assigned To**.', 'Add `Owner` (Single line of text), `DueDate` (Date and time) and `Status` (Single line of text).'],
      hints: ['Module 2. No spaces in names; no Choice or Person columns.'],
      success: 'A simple list that’s easy to filter and delegate.',
      check: ({ app }) => checkListCols(app),
    },
    {
      id: 'connect',
      title: 'Connect the app to the list',
      steps: ['In Studio: **Add data › SharePoint › Gemba Walk › GembaFindings**.', 'If you change the columns after connecting, **Refresh** in the Data pane.'],
      hints: ['Module 2.'],
      success: 'The app sees every column.',
      check: ({ app }) => checkConnected(app),
    },
    {
      id: 'screens',
      title: 'Build the three screens',
      steps: ['Screens `scrBrowse`, `scrDetail` and `scrEdit`.', 'On scrBrowse, a gallery `galFindings` with Items `GembaFindings`.', 'On scrEdit, an edit form `frmFinding` on GembaFindings, Item `galFindings.Selected`.'],
      hints: ['Module 3.'],
      success: 'Browse, detail and edit.',
      check: ({ app }) => all(
        () => checkScreens(app),
        () => checkGallery(app),
        () => checkForm(app),
      ),
    },
    {
      id: 'flow',
      title: 'Make it flow',
      steps: [
        'galFindings.OnSelect `Navigate(scrDetail, ScreenTransition.Fade)`; a back icon on scrDetail with `Back()`.',
        'A + New button: `NewForm(frmFinding); Navigate(scrEdit)`.',
        'A Save button `SubmitForm(frmFinding)`, and frmFinding.OnSuccess `Notify("Saved", NotificationType.Success); Back()`.',
      ],
      hints: ['Module 3.'],
      success: 'Open, add and save: the whole flow works.',
      check: ({ app }) => all(
        () => checkNavigate(app),
        () => checkNewButton(app),
        () => checkSaveButton(app),
      ),
    },
    {
      id: 'filter',
      title: 'Filter and sort, delegably',
      steps: [
        'On scrBrowse, a text input `txtSearch` and a drop-down `drpStatus` with Items `["Open", "In progress", "Closed"]`.',
        'galFindings.Items: `SortByColumns(Filter(GembaFindings, Status = drpStatus.Selected.Value, StartsWith(Area, txtSearch.Value)), "DueDate", SortOrder.Ascending)`.',
      ],
      hints: ['Module 4. No yellow warning triangle.'],
      success: 'Every finding counts, even the newest.',
      check: ({ app }) => checkGalleryFilter(app),
    },
    {
      id: 'quality',
      title: 'Clean and named',
      steps: ['Open **App checker** and fix everything it finds.', 'Name every screen and control with a prefix.'],
      hints: ['Modules 5 and 6. Icons need an AccessibleLabel.'],
      success: 'An app others can read and trust.',
      check: ({ app, log }) => all(
        () => checkClean(app, log),
        () => checkNames(app),
      ),
    },
    {
      id: 'ship',
      title: 'Ship it',
      steps: [
        'Write a **description** in Settings.',
        'Save and **publish**.',
        `**Share** with **${GROUP}** (User) and **${COOWNER}** (Co-owner), with an email invitation.`,
        `In SharePoint, give **${GROUP}** **Edit** on the list.`,
      ],
      hints: ['Modules 5 and 6.'],
      success: 'Live, shared, owned and documented. Well done!',
      check: ({ app }) => all(
        () => checkDescribed(app),
        () => checkPublished(app),
        () => checkShared(app),
        () => checkListAccess(app),
      ),
    },
  ],
  build: () => buildApp('list'),
};

export default pa7;
