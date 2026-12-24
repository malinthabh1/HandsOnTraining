# Knowvia: handover notes for Claude Code

Read this first, then `README.md`. It records what the code doesn't tell you:
how the owner likes to work, the house rules, and where things stand.

## The project

- **Knowvia** is an Office practice web app. Learners do real tasks in a browser copy of
  Windows, Excel, Word, PowerPoint, Power BI, Power Apps or Power Automate; every task checks itself and explains what's wrong.
  It's in English and Sinhala.
- **Live:** https://knowvia.cc (Vercel, auto-deploys on every push to `main`).
- **Repo:** `malinthabh1/HandsOnTraining` (public). This app lives in `excel-practice-lab/`.
- **Stack:** Vite 8, React 19, TypeScript, Vitest (node environment, no DOM). Hash routes (`#/p3`).
  No backend: everything is saved in localStorage.

### Courses

| Course | Route | Module ids | Editor |
|---|---|---|---|
| Computer Basics | `#/pc` | `d1`–`d6` | `src/pc/PcDesktop.tsx` |
| Computer Skills Intermediate | `#/pci` | `di1`–`di6` | the same desktop, with `PcState.pro` set |
| Excel Basics | `#/basics` | `m1`–`m7` | grid (`src/grid`) |
| Excel Advanced | `#/advanced` | `a1`–`a6` | grid |
| Word Basics | `#/word` | `w1`–`w6` | `src/word/WordEditor.tsx` |
| Word Intermediate | `#/wordi` | `wi1`–`wi6` | the same Word editor, with `desktop: true` |
| PowerPoint Basics | `#/ppt` | `p1`–`p6` | `src/ppt/PptEditor.tsx` |
| PowerPoint Intermediate | `#/ppti` | `pi1`–`pi6` | the same PowerPoint editor, with `desktop: true` |
| Power BI Basics | `#/pbi` | `b1`–`b7` | `src/pbi/PbiEditor.tsx` |
| Power Apps Basics | `#/pa` | `c1`–`c7` | `src/pa/PaEditor.tsx` |
| Power Automate Basics | `#/flow` | `f1`–`f7` | `src/flow/FlowEditor.tsx` |

## State at the first handover (11 Dec 2026)

Courses added since then are listed under the gaps below; see `git log` for the latest work.

- Type-check, tests and `npm run build` all passed.
- PowerPoint Basics was the latest work. It was checked in the browser: slide size, layouts,
  the title placeholder, Slide Show keys (next, jump to slide, Esc), table insert and cell
  paste, Sinhala, and the home page. **Not clicked through by hand:** the animation, comment,
  Speaker Coach and print tasks. The model tests (`src/course/ppt.course.test.ts`) cover them.

### Known gaps / possible next steps

- Power BI Basics (`b1`–`b7`) was added after this handover. See "Power BI practice" below.
- Power Apps Basics (`c1`–`c7`) was added after that. See "Power Apps practice" below.
- Computer Basics (`d1`–`d6`) came next, and is listed first on the home page. See "Computer Basics practice" below.
- Three intermediate courses follow (Dec 2026), from the owner's three decks: Word, PowerPoint and Computer Skills Intermediate. See their sections below.
- Power Automate Basics (`f1`–`f7`) came after those (Dec 2026). See "Power Automate practice" below.
- The main bundle is over 1 MB (Vite warns about chunk size). The editors are already lazy;
  the course data and the Sinhala translations are not.
- In the browser preview pane, keyboard Ctrl+V can't read the clipboard. To test a paste,
  dispatch a `ClipboardEvent('paste')` with a `DataTransfer`. This is a limit of the pane;
  the app itself is fine.
- `src/ppt/PptEditor.tsx` ends with `export { variantOf };`, which is harmless and unused.

## How the owner works (follow these)

- **The owner pushes.** Commit locally, then give `git push` instructions; never push yourself.
- End every commit message with:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- **Don't run Prettier** on repo files. It reformats everything. Make edits that keep the
  existing style.
- **Line endings are mixed** (some files CRLF, some LF). Keep each file's own ending; when
  editing by script, read and write with `newline=''` in Python.
- Brand colour: navy (`.theme-knowvia`). App themes: `.theme-excel` (green), `.theme-word`
  (blue), `.theme-ppt` (#c43e1c orange). No "Coming soon" cards on the home page.
- Navigation is by category, to keep scrolling short: `CATEGORIES` in `src/course/index.ts` drives the top bar
  (`SiteNav` in `Home.tsx`), the home tiles and the category pages. A new app goes in one category (a test checks it).
  At 1366 × 768 the category and progress pages should fit one screen.
- Plain, short UI text. Sinhala keeps English Office terms (Ribbon, Slide Show, table,
  click…) as learners see them in the real apps.

## Commands

```bash
cd excel-practice-lab
npm install
npm run dev -- --port 5179 --strictPort   # or preview_start name "excel-lab" (../.claude/launch.json)
npx tsc -b --noEmit
npx vitest run
npm run build
```

### Checking in the browser

- Use the in-app browser with `preview_start` `{name: "excel-lab"}`. It runs at localhost:5179.
  Set a 1440×880 viewport; the editors are cramped in a narrow pane.
- **The owner's own progress lives in that browser's localStorage.** Before testing, back up
  `localStorage` (keys `epl:progress:v1`, `epl:lang`, `epl:wb:<module>:v<n>`) and restore it
  exactly afterwards.
- `window.confirm` is auto-cancelled in the pane. For "Reset presentation/document", stub
  `window.confirm = () => true` first.

## Architecture in one page

- `src/course/index.ts`: `COURSES`, `COURSE` (all modules), `courseOf`, `appOf`,
  `numLabel` ("PowerPoint {n}"…). `src/course/types.ts`: module, task, quiz and check types,
  plus `quizCheck`.
- **A module** (`ppt2.ts` etc.) has `id, app, course, title, tagline, minutes, learn[]`
  (title, body, keys, table, tip), `tasks[]` (id, title, steps, hints, success, `check(ctx)`,
  optional `quiz`) and `build()`, which returns the fresh practice file.
- **Practice data and checks** are kept per app: `advData.ts`, `wordData.ts`, `pptData.ts`.
  `pptData.buildDeck(stage)` builds the rough deck at different stages of finish. The
  misspellings (tagret, acheived, breakdwon) are deliberate.
- `src/pages/ModulePage.tsx` picks the editor by `mod.app` (grid, Word or PPT), builds the
  check context (`makeCtx` / `makeWordCtx` / `makePptCtx`) and runs the checks on each change.
- **Progress** (`src/progress.ts`): `useProgress()` holds the ticks; `resets.reset(ids | null)`
  clears the ticks, hint counts and `epl:wb:*` practice files of those modules (null: all),
  keeping a `ResetSnapshot` so `resets.undoReset()` can put them back. `resets.epoch` is in the
  module page's `key`, so an open module reloads after a reset or undo. The undo offer
  (`src/ui/ResetNote.tsx`) is dropped when the route changes. The header's "Reset sheets/
  computer…" button is different: it only rebuilds the practice file and keeps the ticks.
- The event log is saved next to the practice file (`epl:wb:<id>:v<n>:log`), so checks that look at
  steps survive a reload. A pending save is flushed when the module closes.
- `src/pages/paneKeys.ts`: F6 moves between practice, tasks and header; app shortcuts (F5, Ctrl + S…)
  pressed while the focus is on the tasks or notes are passed to the editor.
- Editors log events (`{type:'cmd', name, detail}`, and for PPT also `{type:'show', …}`).
  Checks read the model plus that log; for example, `checkTheme` needs both a theme other
  than Office and a `variant` command.
- `src/chunks.ts`: lazy loaders, with a prefetch per app.

### Word Intermediate (`src/word`, `desktop: true`)

- A document with `desktop: true` gets the desktop ribbon (Design, Mailings, Developer, Header & Footer)
  and keys (F4, F9, Alt + F9, F3, Ctrl + Alt + C / V). Word Basics documents don't set it and are unchanged.
- `model.ts` has the extra parts: section breaks, `Run.field`/`arg` (PAGE, DATE, REF, SEQ, MERGEFIELD, IF,
  content controls…), custom `styles`, `sec` (each section's page setup, header, footer and numbering),
  `merge`, `macros`, `parts` (Quick Parts), `others` (files for Compare), `protect`, `label`, `final`, `props`.
- `plus.ts` holds the model functions, `plusRun.ts` the commands, `WordPlus.tsx` the dialogs and panes.
  `run` in `WordEditor.tsx` wraps every command: protection guard, macro recording and F4, then `plusRun`, then `runCore`.
- Fields keep their stored result until they're updated, as in Word, so a stale cross-reference stays stale until F9.
- A header or footer belongs to the first section it's linked to; edits go to that owner.
- `src/course/wiData.ts` has the documents and shared checks; `wordi.course.test.ts` solves every task.
- Redrawing the page while a dialog or the ribbon has the focus keeps the caret: `keptPlace` / `placeAgain` in `dom.ts`.
- The If rule's Compare to box takes a field name here; real Word needs a nested merge field (the lesson says so).
- The deck's Ctrl + Shift + C / V for formatting is the old shortcut; current Word uses Ctrl + Alt + C / V.

### PowerPoint Intermediate (`src/ppt`, `desktop: true`)

- A deck with `desktop: true` gets the desktop features: Slide Master and Record tabs, charts, video, Zoom, sections,
  Merge Shapes, custom shows, Presenter View. PowerPoint Basics decks don't set it and are unchanged.
- `plus.ts` holds the model functions, `plusRun.ts` the commands, `PptPlusRibbon.tsx` the ribbon groups, `PptPlus.tsx` the
  dialogs, panes and Record screen, `PlusBody.tsx` the new object types, `ShowPlus.tsx` the show and Presenter View.
- Slide Master view edits a temporary deck: `intoMaster` turns the master and layouts into slides, `outOfMaster` writes
  every change back to the real deck. In this view `deck.inMaster` is set and `realRef` holds the real deck.
- `Obj.num` keeps an object's default name (“Title 3”) when the order changes; `keepNames` sets it on each commit.
- Morph matches by `!!name` first, then by the same kind and content (`morphFrom`).
- Recording is simulated: no camera or microphone is ever opened, and exports make no file.
- `src/course/piData.ts` has the decks and shared checks; `ppti.course.test.ts` solves every task.

### PowerPoint editor (`src/ppt`)

- `model.ts`: `Deck` → `Slide` → `Obj` (title/subtitle/body placeholders, text, pic, icon,
  shape, table, smart). Positions are in % of the slide. `withLayout` moves placeholders to
  the new layout; new empty placeholders go on top so a click reaches them.
- `SlideView.tsx`: renders a slide at a base size of W×540 pt (W 960 for 16:9, 720 for 4:3)
  and scales it with CSS transform. It's used by the stage, thumbnails, the sorter and the show.
- `text.ts`: contentEditable ⇄ paragraphs (`parasHtml` / `parasFrom`). It reuses Word's run code.
- `PptRibbon.tsx`: tabs and contextual tabs, which call `run(cmd, arg)`. The command names
  must be unique: `size` is font size and `slideSize` is the slide shape. Mixing the two
  up was a real bug.
- `PptEditor.tsx` (~1,500 lines) is the editor: stage, drag/resize, tables (cell selection,
  TSV paste), Format Painter, spelling, comments, notes, views, dialogs.
  `SlideShow.tsx` is the full-screen show and the coach.
- It reuses Word's Save As, Rename, Versions, Share, Comments, Editor and Accessibility
  dialogs and panes from `src/word`.
- Absolute overlays (`.pp-ring`) cover objects. Anything clickable inside an object needs
  `position: relative` to sit above the ring (`.pp-txt` and `.pp-table` have it).

### Power BI practice (`src/pbi`)

- `model.ts`: the `Pbix` file (queries with applied steps, tables, measures, relationships,
  roles, pages and visuals, save/publish/service state). `runSteps` replays Power Query steps.
- `dax.ts`: a small DAX engine (SUM, SUMX, RELATED, CALCULATE, ALL, DIVIDE, TOTALYTD/MTD,
  SAMEPERIODLASTYEAR, CALENDAR, ADDCOLUMNS…) with filter context. Checks use `measureValue`.
- `PbiEditor.tsx` is the Desktop shell; `PbiQuery.tsx` the Power Query Editor;
  `PbiReport.tsx` the canvas; `Visual.tsx` draws visuals; `PbiService.tsx` the service.
- `src/course/pbiData.ts` holds the November 2026 garment-factory data, `buildPbix(stage)`
  ('raw', 'clean', 'model', 'measures', 'report') and the shared checks.
- Time intelligence: the Date table runs to 2027, so YTD is blank with no filter. Checks
  evaluate it under Month = Nov 2026 (`scope` in `MeasureSpec`).
- Sinhala: `si/b1.ts`–`b7.ts`, check messages in `si/pbi-msgs.ts` (`PBI_MSGS`), editor
  toasts in `PBI_EDITOR_MSGS` (merged into `msg-si.ts`).

### Power Apps practice (`src/pa`)

- `model.ts`: the `PaApp` (screens, controls with formula properties, galleries with a
  template, forms with cards, data sources, OnStart, named formulas, versions, sharing,
  Teams) and its SharePoint list (columns with display and internal names, items, permissions).
- `fx.ts`: a small Power Fx engine. `FxRuntime` evaluates formulas (Filter, SortByColumns,
  LookUp, Patch, SubmitForm, Navigate, UpdateContext, Set, Collect…), tracks delegation
  (first 500 items, a warning per formula) and type errors; `appIssues` is App checker.
- `PaEditor.tsx` is Studio (command bar, formula bar, tree view, insert/data/variables panes,
  canvas, properties pane, App checker, Preview); `PaCanvas.tsx` draws a screen;
  `PaDialogs.tsx` holds Add data, Save, Publish, versions, Share, Teams and Settings;
  `PaSharePoint.tsx` is the list (add/edit/delete columns, list permissions).
- `src/course/paData.ts` holds the Gemba walk list (2,140 findings; the newest open ones,
  IDs 2133–2140, sit past the 500-item limit), `buildApp(stage)` ('fromData', 'list',
  'blank', 'screens', 'built', 'messy') and the shared checks. `Try` plays the app in a
  runtime (type in an input, pick a drop-down value, tap a control) so checks test behaviour.
- Tests: `src/course/pa.course.test.ts` solves every module the way a learner would.
- Sinhala: `si/c1.ts`–`c7.ts`, check and Power Fx messages in `si/pa-msgs.ts` (`PA_MSGS`),
  editor toasts in `PA_EDITOR_MSGS` (merged into `msg-si.ts`).

### Power Automate practice (`src/flow`)

- `model.ts`: `PfState` = the flows (draft `def` and `saved`, runs, owners, run-only users) and the
  `World` they act on (SharePoint lists and files, mails, Teams posts, approvals, form responses).
- `defs.ts`: every trigger and action (fields, outputs, connector), `check` (the flow checker), token
  labels, step renaming, and `typedIn` (one undo step per field typed in).
- `expr.ts` is the expression language and the OData filter for Get items. `run.ts` runs a flow:
  loops, conditions, scopes, Run after, approvals that wait, and errors worded like the real ones.
- `FlowEditor.tsx` is the portal (My flows, Create, details, Solutions, runs, Test); `Designer.tsx` is
  the canvas and the pane; `TokenField.tsx` is a text field with tokens; `Apps.tsx` holds the tabs
  for SharePoint, Outlook, Teams, Forms and the Gemba app.
- `src/course/flowData.ts` has the practice world and shared checks. Checks run the learner's flow on
  test items and look at what came out, not at how the flow is built. The clock is fixed at
  18 Dec 2026, 07:30 in Sri Lanka; the deck used Amman time.
- GembaFindings has 130 items, so Get items without a filter stops at 100, as in the real product.
- Tests: `src/course/flow.course.test.ts` solves every module the way a learner would.
- Sinhala: `si/f1.ts`–`f7.ts`, and `si/flow-msgs.ts` (`FLOW_MSGS`, `FLOW_EDITOR_MSGS`).
- Drag and drop in the browser pane can release too early and look broken. Try it again, or by hand.

### Computer Basics practice (`src/pc`)

- `model.ts`: the `PcState`: session (off, lock, PIN, desktop), windows (position, z-order,
  min/max, snap), a flat file system keyed by path (Desktop, Downloads, OneDrive, Pictures,
  `USB Drive (E:)`; ZIP contents, OneDrive status, a deliberately broken file), the Recycle
  Bin, clipboard and its history, Edge (favourites, history, downloads, cookies), settings,
  Teams chats, an MFA prompt and notifications. The practice PIN is `1234`.
- `PcDesktop.tsx` is the shell: lock screen and PIN, desktop icons, taskbar, Start and search,
  window frames (drag, resize, Snap layouts), Alt + Tab, Task view, Quick Settings,
  notifications, the Snipping Tool, clipboard history, context menus and the power menu.
  Keys go to global shortcuts first, then to the top window's handler (`api.onKeys`).
- Browsers can't catch Windows-key shortcuts (and Chrome keeps Ctrl + T/W/N for itself), so
  an **on-screen keyboard** under the desk has sticky ⊞/Ctrl/Alt/Shift keys. Click ⊞ twice
  for a plain Windows key; Alt latched + Tab opens Alt + Tab, and Alt again switches.
- `Explorer.tsx` (tabs, navigation pane, command bar, rename, Recycle Bin, ZIP, USB, OneDrive),
  `Edge.tsx` (tabs, address bar, favourites, downloads, PDF viewer, print to PDF, InPrivate,
  clear data, cookie banner, scam page, sign-in pages), `Apps.tsx` (Settings, Teams, simple
  document windows, SmartScreen), `sites.ts` (the practice web as data), `ctx.ts` (events, `Api`).
- A screenshot is an image clip whose `shows` lists what was on screen (window titles,
  `error:<file>` when the broken file's error is showing); Teams messages keep it.
- `src/course/pcData.ts`: the starting computer (`basePc`, `safetyPc`) and shared checks.
- Tests: `src/course/pc.course.test.ts` solves every module at the state level.
- Sinhala: `si/d1.ts`–`d6.ts`, check messages in `si/pc-msgs.ts` (`PC_MSGS`), toasts in
  `PC_EDITOR_MSGS` (merged into `msg-si.ts`). The simulated Windows UI itself stays in English,
  as it is on the learners' computers; the on-screen keyboard note is translated.

### Computer Skills Intermediate (`src/pc`, `PcState.pro`)

- Everything new hangs on `pc.pro` (`emptyPro()` in `model.ts`). Computer Basics computers have no
  `pro`, so they look and act as before; a test checks this.
- `ProDesk.tsx`: Snap layouts and Snap Assist, snap groups, named virtual desktops, clipboard
  history with pins, Run, Project, Live captions, Magnifier, voice typing. `ProApps.tsx`: Task
  Manager, Windows Security, Outlook. `SettingsPro.tsx`: the extra Settings pages.
- `ExplorerPro.tsx`: bulk rename, copy as path, group by, preview and details panes, version
  history, manage access. `EdgePro.tsx`: tab groups, search tabs, split screen; the rest (profiles,
  vertical tabs, PDF notes, Immersive Reader, Translate, capture, QR) is in `Edge.tsx`.
- `search.ts`: File Explorer's search filters (`ext:`, `datemodified:`, `size:`, `kind:`, quotes,
  OR, NOT) and the sums in Start. "Today" on the practice computer is Tuesday 1 December 2026.
- `src/course/pciData.ts` has the computer (`proPc`), the emails and shared checks;
  `pci.course.test.ts` solves every task. Styles are in `pro.css`.
- Sinhala: `si/di1.ts`–`di6.ts`, with messages and toasts in `si/pci-msgs.ts`.
- Only described in the lessons, not simulated: Edge workspaces and sleeping tabs, drawing on
  PDFs, Network reset, dark mode, PowerToys, the OneDrive website.

## Translation rules (enforced by `src/i18n/i18n.test.ts`)

- `src/i18n/course.ts` has `COURSE_SI` with one overlay per module id (`src/i18n/si/p1.ts`…).
  Every module in `COURSE` must have one.
- An overlay must match the English **exactly in shape**:
  - the same number of learn sections, `body` lines, `keys`, table head columns and rows,
    and the same tip presence
  - per task: title, success, and the same counts of steps, hints and quiz options
- Backtick `` `code` `` and `[[key]]` tokens must be identical to the English.
- Check messages: `msgs` per module (`PPT_MSGS` in `si/ppt-msgs.ts`). Dynamic messages use
  `{0}` templates, which are compiled to regex, and the most specific one wins.
  Editor status messages go in `msg-si.ts` (`PPT_EDITOR_MSGS`).
- UI strings go in `src/i18n/ui-si.ts`, keyed by the exact English. **If you change English
  text in a `t('…')` call, change its key there too.**
- The test checks that each module's fresh-file check message actually translates.

## Adding a new course (the pattern used for Word and PowerPoint)

For a second course in an app that already has an editor, copy how `wordi` is wired: a `course` id in
`types.ts`, `index.ts` (`COURSES`, `NUM_LABEL`), `prefetchFor` in `chunks.ts`, and the Sinhala files.

1. Data and checks in `src/course/<app>Data.ts`; modules in `<app>1–6.ts`; a Learner-style
   test in `<app>.course.test.ts`.
2. Register in `src/course/index.ts` (`COURSES`, `CourseId`, `AppId`, `APPS`, `courseOf`,
   `numLabel`, `appOf`).
3. Editor under `src/<app>/`, a lazy loader in `src/chunks.ts`, a branch in `ModulePage.tsx`,
   the title in `App.tsx`, an icon in `Home.tsx`, a theme in `styles.css`.
4. Sinhala overlays, messages and UI strings; then tsc, tests, build and a browser check.
