# Excel Basics Practice Lab

Hands-on practice for the **Excel Basics** digital training. Learners work in a spreadsheet grid in the
browser; every task checks itself and explains what went wrong.

- **Module 1 – Getting started:** sheets, ranges, Ctrl + Arrow, Ctrl + Shift + Arrow, Name Box, status bar
- **Module 2 – Entering data:** AutoFill, formula fill, Flash Fill (Ctrl + E), Ctrl + Enter, numbers stored as text, leading zeros
- Modules 3–6 are listed as "coming soon".

No backend: progress and practice sheets are saved in the browser (localStorage). Learners can
export/import a progress file from the home page to move devices or send it to a trainer.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine tests (formulas, AutoFill, Flash Fill, navigation)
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
| `src/course` | Lessons, practice workbooks and task checks, one file per module |
| `src/pages` | Home page and module page (notes, grid, tasks) |

### Adding a module

Copy `src/course/module2.ts`, set `available: true`, and register it in `src/course/index.ts`.
Each task has `steps`, `hints`, a `success` message and a `check(ctx)` function that can read cell
values, formulas, formats and selection (`ctx.sheet('Name')`) plus a log of what the learner did
(`ctx.log`: key combos, Name Box jumps, how cells were edited, such as `autofill`, `flashfill` or `ctrlEnter`).
Bump `version` when you change a starting workbook so learners' saved copies of the old one are discarded.

Not affiliated with Microsoft. Excel is a trademark of Microsoft Corporation.
