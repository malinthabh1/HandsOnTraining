# Knowvia (Excel Practice Lab)

Hands-on practice for the **Excel Basics**, **Excel Advanced** and **Word Basics** digital trainings.
Learners work in a spreadsheet grid or a Word-style document in the browser; every task checks itself
and explains what went wrong. English and Sinhala.

- **Excel Basics** (7 modules): from moving around the grid to a finished report
- **Excel Advanced** (6 modules): structured data, dynamic arrays, PivotTables, dashboards and automation
- **Word Basics** (5 modules and a final project): typing, styles, tables and pictures, review and sharing

The home page (`#/`) lists the courses; each course has its own page (`#/basics`, `#/advanced`, `#/word`).

No backend: progress and practice sheets are saved in the browser (localStorage). Learners can
export/import a progress file from the home page to move devices or send it to a trainer.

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
| `src/word` | The Word practice editor: document model, page (contentEditable), ribbon, dialogs and panes (Navigation, Comments, Editor, Accessibility) |
| `src/course` | Lessons, practice workbooks or documents and task checks, one file per module |
| `src/i18n` | Sinhala: screen text, shared messages, and one overlay per module in `src/i18n/si` |
| `src/pages` | Home page, course pages and module page (notes, grid or document, tasks) |

### Adding a module

Copy `src/course/module2.ts`, set `available: true`, and register it in `src/course/index.ts`.
Each task has `steps`, `hints`, a `success` message and a `check(ctx)` function that can read cell
values, formulas, formats and selection (`ctx.sheet('Name')`) plus a log of what the learner did
(`ctx.log`: key combos, Name Box jumps, how cells were edited, such as `autofill`, `flashfill` or `ctrlEnter`).
Bump `version` when you change a starting workbook so learners' saved copies of the old one are discarded.

Word modules (`src/course/word*.ts`) work the same way: `build()` returns a document, and `check(ctx)` reads
the document model (`ctx.doc`) and a log of commands, keys and selections (`ctx.log`).

Not affiliated with Microsoft. Excel and Word are trademarks of Microsoft Corporation.
