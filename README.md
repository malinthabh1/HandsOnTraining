# Knowvia (Excel Practice Lab)

Hands-on practice for the **Computer Basics**, **Computer Skills Intermediate**, **Excel Basics**, **Excel Advanced**, **Word Basics**, **Word Intermediate**, **PowerPoint Basics**,
**PowerPoint Intermediate**, **Power BI Basics**, **Power Apps Basics** and **Power Automate Basics** digital trainings. Learners work on a Windows 11-style desktop, in a spreadsheet grid, a
Word-style document, a slide deck, a Power BI Desktop-style report, a Power Apps Studio-style app or a cloud flow designer in the
browser; every task checks itself
and explains what went wrong. English and Sinhala.

- **Computer Basics** (5 modules and a final project): Windows, File Explorer, Edge, staying safe and getting help
- **Computer Skills Intermediate** (5 modules and a final project): shortcuts and Snap layouts, search and OneDrive, Edge tools, a healthy PC, security
- **Excel Basics** (7 modules): from moving around the grid to a finished report
- **Excel Advanced** (6 modules): structured data, dynamic arrays, PivotTables, dashboards and automation
- **Word Basics** (5 modules and a final project): typing, styles, tables and pictures, review and sharing
- **Word Intermediate** (5 modules and a final project): custom styles, long documents, fields and forms, mail merge, review and macros
- **PowerPoint Basics** (6 modules): slides, layouts, design, animation, presenting and sharing
- **PowerPoint Intermediate** (5 modules and a final project): Slide Master, clear charts, Morph and Zoom, Presenter View, recording and final checks
- **Power BI Basics** (6 modules and a final project): Power Query, the data model, DAX measures, visuals, publishing and sharing
- **Power Apps Basics** (6 modules and a final project): a SharePoint list, screens and controls, Power Fx, testing, publishing and sharing
- **Power Automate Basics** (6 modules and a final project): triggers and actions, conditions and loops, approvals and reminders, fixing failed runs, sharing

The home page (`#/`) lists the courses in three categories, each with its own page in the top bar (`#/computer`, `#/office`, `#/power`), beside My progress (`#/progress`). Each course has its own page (`#/pc`, `#/pci`, `#/basics`, `#/advanced`, `#/word`, `#/wordi`, `#/ppt`, `#/ppti`, `#/pbi`, `#/pa`, `#/flow`).

No backend: progress and practice sheets are saved in the browser (localStorage). Learners can
export/import a progress file from My progress to move devices or send it to a trainer.
They can also start over at three levels, each with an Undo: one module (bottom of its task list),
one course (bottom of the course page) or everything (Start over, on My progress). A reset clears
ticked tasks, hint counts and saved practice files; the learner's name and language stay.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine, course and translation tests
npm run build      # static site in dist/
npm run preview    # serve the built site locally
```

## Deploy

**Vercel:** import the GitHub repo in Vercel. It detects Vite (build `npm run build`, output `dist`). Every
push deploys, and pull requests get preview links.

**GitHub Pages:** push to `main`, then in the repo go to *Settings › Pages › Source* and pick
*GitHub Actions*. `.github/workflows/pages.yml` builds with the right base path (`/<repo-name>/`).
The app uses hash URLs (`#/m1`), so refreshing any page works on Pages.

## How it's built

| Folder | What's in it |
|---|---|
| `src/engine` | Spreadsheet engine with no dependencies: formula parser and evaluator, input parsing and number formats, AutoFill series, Flash Fill pattern learning, Ctrl + Arrow navigation |
| `src/grid` | The grid UI: selection, editing, fill handle, clipboard, Name Box, formula bar, status bar, sheet tabs |
| `src/word` | The Word practice editor: document model, page (contentEditable), ribbon, dialogs and panes (Navigation, Comments, Editor, Accessibility), plus the desktop-only tools for the intermediate course |
| `src/ppt` | The PowerPoint practice editor: slides, layouts, ribbon, Slide Show |
| `src/pbi` | The Power BI practice: Desktop (Report, Table, Model and DAX query views), Power Query Editor, a small DAX engine and a simulated Power BI service |
| `src/pa` | The Power Apps practice: Studio (tree view, formula bar, canvas, properties, App checker, Preview), a small Power Fx engine and a simulated SharePoint list |
| `src/flow` | The Power Automate practice: flow designer, an expression and run engine, run history, and small SharePoint, Outlook, Teams, Forms and Power Apps tabs that start flows and show what they did |
| `src/pc` | The Computer Basics and Intermediate practice: a Windows 11 desktop (lock screen, taskbar, Start, windows and Snap, Quick Settings, Snipping Tool), File Explorer, Edge with a small practice web, Settings and Teams, plus an on-screen keyboard for Windows-key shortcuts |
| `src/course` | Lessons, practice workbooks or documents and task checks, one file per module |
| `src/i18n` | Sinhala: screen text, shared messages, and one overlay per module in `src/i18n/si` |
| `src/pages` | Home page, course pages and module page (notes, grid or document, tasks) |

### Adding a module

Copy `src/course/module2.ts`, set `available: true`, and register it in `src/course/index.ts`.
Each task has `steps`, `hints`, a `success` message and a `check(ctx)` function that can read cell
values, formulas, formats and selection (`ctx.sheet('Name')`) plus a log of what the learner did
(`ctx.log`: key combos, Name Box jumps, how cells were edited, such as `autofill`, `flashfill` or `ctrlEnter`).
Bump `version` when you change a starting workbook so learners' saved copies of the old one are discarded.

Word modules (`src/course/word*.ts` and `wi*.ts`) work the same way: `build()` returns a document, and `check(ctx)` reads
the document model (`ctx.doc`) and a log of commands, keys and selections (`ctx.log`).

Power BI modules (`src/course/pbi*.ts`) build a `.pbix`-like file (`buildPbix(stage)` in `pbiData.ts`);
`check(ctx)` reads its queries, model, measures, pages and service state (`ctx.pbix`) and a command log.

Power Apps modules (`src/course/pa*.ts`) build a canvas app and its SharePoint list (`buildApp(stage)` in
`paData.ts`); `check(ctx)` reads the app (`ctx.app`: screens, controls, formulas, versions, sharing) and a
command log, and can play the app with the `Try` runtime (type, pick, tap) to check what it really does.

Power Automate modules (`src/course/flow1.ts`–`flow7.ts`) build flows and the lists they use (`flowData.ts`); `check(ctx)`
reads the flows and the practice world (`ctx.s`), and runs the learner's flow on test items (`tryItem`, `tryNow`), so any flow
that does the job passes.

Computer Basics modules (`src/course/pc*.ts`) build the practice computer (`basePc()` and `safetyPc()` in
`pcData.ts`); `check(ctx)` reads its state (`ctx.pc`: session, windows, files, Edge, settings, Teams) and a
log of keys and commands (`ctx.log`). The Intermediate modules (`di1.ts`–`di6.ts`) start from `proPc()` in
`pciData.ts`, which adds `ctx.pc.pro` and switches the extra features on.

Not affiliated with Microsoft. Windows, Excel, Word, PowerPoint, Power BI, Power Apps and Power Automate are trademarks of Microsoft Corporation.
