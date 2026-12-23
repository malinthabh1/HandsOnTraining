/**
 * The practice deck of the PowerPoint course: one monthly line performance review, given to each
 * module at the stage that module works on, plus the checks the modules share.
 */
import { pcmds, ranCmd, shows, type PptCtx } from '../ppt/ctx';
import {
  accessibilityIssues,
  bodies,
  clean,
  findSlide,
  isNumberLike,
  makeSlide,
  newDeck,
  newId,
  objText,
  paraText,
  slideIndex,
  slideTitle,
  slideWith,
  spellingIssues,
  tp,
  wordsIn,
  type Deck,
  type Obj,
  type Slide,
  type TPara,
} from '../ppt/model';
import type { CheckResult } from './types';
import { FIGURES, TABLE_HEAD } from './wordData';

export { FIGURES, TABLE_HEAD };

export const DECK_TITLE = 'Line Performance Review';
export const DECK_SUB = 'November 2026 · Production Planning';
export const FILE_NAME = 'Line Performance – Nov 2026';

export const SLIDE1_NOTE = 'Welcome everyone. This review covers November output for lines L01 to L05. Keep it to ten minutes and leave time for questions at the end.';

/** The text-heavy paragraph module 2 turns into bullets (with three spelling mistakes). */
export const SUMMARY_LONG =
  'Total output for the month was 57,650 pieces which was slightly below the tagret of 58,000 pieces so we acheived 99.4% of the plan. Three of the five lines met or exceeded their target and L02 was the main shortfall because of a machine breakdwon in the first week of the month that cost 6.5 hours.';
export const SUMMARY_BULLETS = ['99.4% of target', '57,650 vs 58,000 pieces', '3 of 5 lines on target', 'L02 short: breakdown'];
export const SUMMARY_NOTES = 'Output 57,650, which is 350 short of plan. Three lines on or above target. L02: needle-bar breakdown, 6.5 hours lost. Ask Maintenance to confirm the weekly check.';

export const HIGHLIGHTS = ['L03 reached 106.7% of target', 'L01 and L05 above target', 'Changeover cut to 40 min'];
/** The highlight pasted in from an email, with its own odd look. */
export const ODD = 1;

export const PLAN = ['Run the changeover checklist on L04', 'Copy the L01 changeover method to L04', 'Review the L02 target with planning'];
export const ISSUES: [string, number][] = [
  ['L02 needle-bar breakdown: 6.5 hours lost', 0],
  ['Action: Maintenance adds a weekly check', 1],
  ['L04 changeover took 95 min', 0],
  ['Action: IE team trials a checklist', 1],
];

export const FIGURES_TSV = [TABLE_HEAD, ...FIGURES].map((r) => r.join('\t'));

export const HIGHLIGHT_ICONS = ['trophy', 'target', 'clock'];

export interface Stage {
  /** Module 2's fixes: widescreen, layouts, short text, order, spelling, Questions slide */
  text?: boolean;
  /** Module 3's look: theme, Designer, table, icons, SmartArt */
  visuals?: boolean;
  /** Module 4's movement and notes */
  motion?: boolean;
  /** Leave the Summary notes empty (module 4 writes them) */
  noSummaryNotes?: boolean;
  /** Module 5's starting problems: a missing title, a missing alt text and a partner's comment */
  review?: boolean;
}

const oddRuns = (t: string) => [{ t, font: 'Comic Sans MS', color: '#C00000', u: true }];

/** The practice deck at a stage of the course. */
export function buildDeck(stage: Stage = {}): Deck {
  const { text, visuals, motion, review } = stage;
  const notesOf = (n: string) => n;

  // 1 — title slide
  const title = makeSlide('Title Slide', { title: [tp(DECK_TITLE)], subtitle: [tp(DECK_SUB)] }, { notes: SLIDE1_NOTE });
  title.objs.push({ id: newId(), kind: 'pic', pic: 'sewing', x: 40, y: 71, w: 20, h: 22, alt: visuals ? 'Operators working on a sewing line' : '' });
  if (visuals) title.design = 'band';

  // 2 — summary
  const summary = makeSlide(
    'Title and Content',
    { title: [tp('Summary')], body: text ? SUMMARY_BULLETS.map((b) => tp(b)) : [tp(SUMMARY_LONG)] },
    { notes: text && !stage.noSummaryNotes ? notesOf(SUMMARY_NOTES) : '' },
  );

  // 3 — highlights
  const hl: TPara[] = HIGHLIGHTS.map((h, i) => (i === ODD && !text ? { runs: oddRuns(h), lvl: 0 } : tp(h)));
  const highlights = makeSlide('Title and Content', { title: [tp('Highlights')], body: hl });
  if (visuals) {
    const body = bodies(highlights)[0];
    body.x = 16;
    body.w = 78;
    HIGHLIGHT_ICONS.forEach((ic, i) =>
      highlights.objs.push({ id: newId(), kind: 'icon', pic: ic, x: 6, y: 25 + i * 13, w: 6, h: 10.67, fill: '#4c956c', alt: review && i === 2 ? '' : `${ic[0].toUpperCase()}${ic.slice(1)} icon` }),
    );
  }
  if (motion) bodies(highlights)[0].anim = { effect: 'Fade', byPara: true, start: 'click' };

  // 4 — output by line: a Blank slide with a hand-made title until module 2
  let output: Slide;
  if (!text) {
    output = makeSlide('Blank');
    output.objs.push({ id: newId(), kind: 'text', x: 6, y: 6, w: 60, h: 12, paras: [{ runs: [{ t: 'Output by line', b: true, size: 30 }], lvl: 0 }] });
    output.objs.push(figuresBox());
  } else {
    output = makeSlide('Title Only', { title: [tp('Output by line')] });
    output.objs.push(visuals ? outputTable() : figuresBox());
  }

  // 5 & 6 — issues and plan (in the wrong order until module 2)
  const issues = makeSlide('Title and Content', { title: [tp('Issues and actions')], body: ISSUES.map(([t, l]) => tp(t, text ? l : 0)) });
  const plan = makeSlide('Title and Content', { title: [tp('Plan for December')], body: visuals ? [] : PLAN.map((p) => tp(p)) });
  if (visuals) {
    plan.objs = plan.objs.filter((o) => o.kind !== 'body');
    plan.objs.push({ id: newId(), kind: 'smart', x: 6, y: 30, w: 88, h: 42, smart: { layout: 'process', items: PLAN } });
  }

  const slides = [title, summary, highlights, output, ...(text ? [issues, plan] : [plan, issues])];

  // 7 — questions
  if (text) {
    if (review) {
      const q = makeSlide('Blank');
      q.objs.push({ id: newId(), kind: 'text', x: 20, y: 38, w: 60, h: 20, paras: [{ runs: [{ t: 'Questions?', size: 54 }], lvl: 0, align: 'center' }] });
      slides.push(q);
    } else slides.push(makeSlide('Title Only', { title: [tp('Questions?')] }));
  }

  if (motion) slides.forEach((s) => (s.transition = { effect: 'Fade', dur: 0.7 }));

  const deck = newDeck(slides, {
    size: text ? '16:9' : '4:3',
    ...(visuals ? { theme: 'facet', variant: 0 } : {}),
    ...(text ? { name: FILE_NAME, cloud: true, autosave: true } : {}),
  });
  if (review)
    deck.comments = [
      {
        id: newId('c'),
        author: 'Partner',
        text: 'Can we show the L02 downtime in hours on this slide too?',
        replies: [],
        resolved: false,
        slide: issues.id,
      },
    ];
  return deck;
}

function figuresBox(): Obj {
  return { id: newId(), kind: 'text', x: 6, y: 26, w: 80, h: 50, paras: FIGURES_TSV.map((l) => ({ runs: [{ t: l }], lvl: 0 })) };
}

export function outputTable(): Obj {
  return {
    id: newId(),
    kind: 'table',
    x: 6,
    y: 26,
    w: 88,
    h: 56,
    table: {
      style: 'light',
      header: true,
      banded: true,
      rows: [TABLE_HEAD, ...FIGURES].map((r) => r.map((t, i) => ({ t, ...(i > 0 ? { align: 'right' as const } : {}) }))),
    },
  };
}

/* ------------------------------------------------------------------ checks */

const fail = (msg: string): CheckResult => ({ pass: false, msg });
const ok: CheckResult = { pass: true };

export const ran = (ctx: PptCtx, name: string, test?: (d: string) => boolean) => ranCmd(ctx.log, name, test);

export function checkSaved({ deck }: PptCtx): CheckResult {
  if (!deck.cloud) return fail('Save the file to OneDrive (File › Save As › OneDrive).');
  if (!deck.autosave) return fail('Turn AutoSave on (top left).');
  if (/^presentation\d*$/i.test(deck.name.trim())) return fail('Give the file a clear name instead of Presentation1.');
  if (!/line/i.test(deck.name) || !/(perf|review)/i.test(deck.name) || !/(nov|2026)/i.test(deck.name)) return fail('Name it so it says what and when: Line Performance – Nov 2026.');
  return ok;
}

export function checkWidescreen({ deck }: PptCtx): CheckResult {
  return deck.size === '16:9' ? ok : fail('Change the slide size to Widescreen (16:9): Design › Slide Size.');
}

export function checkOutputLayout({ deck }: PptCtx): CheckResult {
  const s = slideWith(deck, 'Output by line');
  if (!s) return fail('The Output by line slide is missing.');
  if (s.layout !== 'Title Only') return fail('Give the Output by line slide the Title Only layout (Home › Layout).');
  if (clean(slideTitle(s)).toLowerCase() !== 'output by line') return fail('Type Output by line in the title placeholder (the dotted box at the top).');
  if (s.objs.some((o) => o.kind === 'text' && clean(objText(o)).toLowerCase() === 'output by line')) return fail('Delete the old hand-made title text box: the title placeholder replaces it.');
  return ok;
}

const summarySlide = (d: Deck) => findSlide(d, 'Summary');

export function checkSummaryShort({ deck }: PptCtx): CheckResult {
  const s = summarySlide(deck);
  if (!s) return fail('The Summary slide is missing.');
  const paras = bodies(s).flatMap((b) => (b.paras ?? []).map(paraText)).map(clean).filter(Boolean);
  if (paras.length < 3) return fail('Split the Summary paragraph into at least three short bullets: press Enter between points.');
  const long = paras.find((p) => wordsIn(p) > 8);
  if (long) return fail(`Shorten this bullet to a few words (about 6): “${long.slice(0, 40)}${long.length > 40 ? '…' : ''}”`);
  return ok;
}

export function checkSummaryNotes({ deck }: PptCtx, min = 12): CheckResult {
  const s = summarySlide(deck);
  if (!s) return fail('The Summary slide is missing.');
  if (wordsIn(s.notes) < min) return fail('Put the details in the Summary slide’s notes: the figures and the reason for the L02 shortfall.');
  if (!/\d/.test(s.notes)) return fail('Add the figures to the notes, so you have them while you present.');
  return ok;
}

export function checkIndents({ deck }: PptCtx): CheckResult {
  const s = findSlide(deck, 'Issues and actions');
  if (!s) return fail('The Issues and actions slide is missing.');
  const paras = bodies(s).flatMap((b) => b.paras ?? []).filter((p) => clean(paraText(p)));
  const action = paras.filter((p) => /^action/i.test(clean(paraText(p))));
  if (!action.length) return fail('The Action lines are missing from Issues and actions.');
  if (action.some((p) => p.lvl < 1)) return fail('Move each Action line one level in: click in it and press Tab.');
  if (paras.some((p) => !/^action/i.test(clean(paraText(p))) && p.lvl > 0)) return fail('Only the Action lines move in: the issues stay at the top level (Shift + Tab).');
  return ok;
}

export function checkOddLook({ deck }: PptCtx): CheckResult {
  const s = findSlide(deck, 'Highlights');
  if (!s) return fail('The Highlights slide is missing.');
  const odd = bodies(s)
    .flatMap((b) => b.paras ?? [])
    .find((p) => p.runs.some((r) => r.t.trim() && (r.font || r.color || r.u || r.size)));
  if (odd) return fail(`“${clean(paraText(odd))}” still looks different. Use Format Painter from another bullet, or Ctrl + Space.`);
  return ok;
}

export function checkSpelling({ deck }: PptCtx): CheckResult {
  const left = spellingIssues(deck);
  if (left.length) return fail(`Spelling to fix: ${left.length === 1 ? `“${left[0].word}”` : `${left.length} words, starting with “${left[0].word}”`}. Review › Spelling, or right-click a red word.`);
  return ok;
}

export function checkOrder({ deck }: PptCtx): CheckResult {
  const i = slideIndex(deck, findSlide(deck, 'Issues and actions'));
  const p = slideIndex(deck, findSlide(deck, 'Plan for December'));
  if (i < 0 || p < 0) return fail('Keep both the Issues and actions and the Plan for December slides.');
  if (i > p) return fail('Drag the Issues and actions thumbnail above Plan for December.');
  return ok;
}

export function checkQuestions({ deck }: PptCtx): CheckResult {
  const last = deck.slides[deck.slides.length - 1];
  if (!last || !/^questions\??$/i.test(clean(slideTitle(last)))) return fail('Add a last slide with the title Questions? (Ctrl + M, then type in the title placeholder).');
  return ok;
}

export function checkTheme(ctx: PptCtx): CheckResult {
  if (ctx.deck.theme === 'office') return fail('Pick a theme on the Design tab.');
  if (!ran(ctx, 'variant')) return fail('Now pick a Variant on the Design tab.');
  return ok;
}

export function checkDesigner({ deck }: PptCtx): CheckResult {
  return deck.slides[0]?.design ? ok : fail('Open Designer on the title slide and click a design.');
}

const tableOf = (d: Deck) => slideWith(d, 'Output by line')?.objs.find((o) => o.kind === 'table');

export function checkTable({ deck }: PptCtx): CheckResult {
  const s = slideWith(deck, 'Output by line');
  if (!s) return fail('The Output by line slide is missing.');
  const t = tableOf(deck);
  if (!t?.table) return fail('Insert a table on Output by line: Insert › Table, 4 columns × 6 rows.');
  const rows = t.table.rows;
  if (rows[0]?.length !== 4 || rows.length < 6) return fail(`The table needs 4 columns and 6 rows (it has ${rows[0]?.length ?? 0} × ${rows.length}).`);
  const want = [TABLE_HEAD, ...FIGURES];
  for (let r = 0; r < want.length; r++)
    for (let c = 0; c < 4; c++)
      if (clean(rows[r]?.[c]?.t ?? '').toLowerCase() !== want[r][c].toLowerCase())
        return fail(`Row ${r + 1}, column ${c + 1} should say ${want[r][c]}. Tip: copy the lines from the text box and paste them into the first cell.`);
  if (s.objs.some((o) => o.kind === 'text' && /12,170/.test(objText(o)))) return fail('Delete the old text box with the figures: the table replaces it.');
  return ok;
}

export function checkTableStyle(ctx: PptCtx): CheckResult {
  const t = tableOf(ctx.deck);
  if (!t?.table) return fail('Insert the table first.');
  if (!ran(ctx, 'tableStyle')) return fail('Pick a style from Table Design › Table Styles.');
  const bad = t.table.rows.slice(1).some((r) => r.some((c, i) => i > 0 && isNumberLike(c.t) && c.align !== 'right'));
  if (bad) return fail('Right-align the numbers: select the number columns, then Align Right (Ctrl + R).');
  return ok;
}

export function checkIcons({ deck }: PptCtx): CheckResult {
  const s = findSlide(deck, 'Highlights');
  if (!s) return fail('The Highlights slide is missing.');
  const icons = s.objs.filter((o) => o.kind === 'icon');
  if (icons.length < 3) return fail(`Add an icon for each highlight: Insert › Icons (${icons.length} of 3).`);
  if (icons.some((o) => !o.fill || o.fill.toLowerCase() === '#000000')) return fail('Recolour the icons with a theme colour: Graphics Format › Graphics Fill.');
  const lefts = icons.map((o) => o.x);
  const centers = icons.map((o) => o.x + o.w / 2);
  const same = (v: number[]) => Math.max(...v) - Math.min(...v) < 0.6;
  if (!same(lefts) && !same(centers)) return fail('Line the icons up: select all three, then Arrange › Align › Align Left.');
  const down = [...icons].sort((a, b) => a.y - b.y);
  if (down.some((o, i) => i && o.y < down[i - 1].y + down[i - 1].h * 0.7)) return fail('The icons cover each other. Drag each one beside its highlight.');
  return ok;
}

export function checkAlt({ deck }: PptCtx): CheckResult {
  for (const [i, s] of deck.slides.entries())
    for (const o of s.objs)
      if ((o.kind === 'pic' || o.kind === 'icon') && !o.decorative && !o.alt?.trim())
        return fail(`A ${o.kind === 'icon' ? 'icon' : 'picture'} on slide ${i + 1} has no alt text. Right-click it › View Alt Text.`);
  return ok;
}

export function checkSmartArt({ deck }: PptCtx): CheckResult {
  const s = findSlide(deck, 'Plan for December');
  if (!s) return fail('The Plan for December slide is missing.');
  const sm = s.objs.find((o) => o.kind === 'smart');
  if (!sm?.smart) return fail('Turn the plan into SmartArt: select the bullets, then Home › Convert to SmartArt › Basic Process.');
  if (sm.smart.layout !== 'process') return fail('Use a process layout (Basic Process): the plan is a sequence of steps.');
  if (sm.smart.items.filter((t) => t.trim()).length < 3) return fail('The SmartArt needs all three steps of the plan.');
  if (bodies(s).some((b) => objText(b).trim())) return fail('Delete the bullet list now that the SmartArt shows the plan.');
  return ok;
}

export function checkTransitions({ deck }: PptCtx): CheckResult {
  const fx = deck.slides.map((s) => s.transition?.effect ?? 'None');
  if (fx.every((f) => f === 'None')) return fail('Pick a transition on the Transitions tab, then Apply To All.');
  if (new Set(fx).size > 1) return fail('Use one transition for every slide: click Apply To All.');
  return ok;
}

export function checkAnimation({ deck }: PptCtx): CheckResult {
  const s = findSlide(deck, 'Highlights');
  const b = s && bodies(s)[0];
  if (!b) return fail('The Highlights slide is missing its bullets.');
  if (!b.anim) return fail('Select the Highlights bullets and pick an entrance on the Animations tab (Appear or Fade).');
  if (!b.anim.byPara) return fail('Make the points appear one at a time: Effect Options › By Paragraph.');
  return ok;
}

export function checkCoach(ctx: PptCtx): CheckResult {
  const runs = pcmds(ctx.log, 'coach');
  if (!runs.length) return fail('Start Slide Show › Rehearse with Coach and talk through a few slides.');
  if (!runs.some((e) => Number(e.detail) >= 3)) return fail('Rehearse at least three slides before you end, then read the report.');
  return ok;
}

export function checkPresent(ctx: PptCtx): CheckResult {
  const all = shows(ctx.log).filter((s) => s[0]?.action === 'start' && s[0].detail === 'beginning');
  if (!all.length) return fail('Start the show from the beginning: Slide Show › From Beginning.');
  const did = (s: (typeof all)[number], a: string, d?: string) => s.some((e) => e.action === a && (d === undefined || e.detail === d));
  // Any one complete show will do; the message is about the latest one.
  if (all.some((s) => did(s, 'next') && did(s, 'prev') && did(s, 'jump', '5') && did(s, 'black') && did(s, 'end'))) return ok;
  const last = all[all.length - 1];
  const has = (a: string, d?: string) => did(last, a, d);
  if (!has('next')) return fail('In the show, go forward with the Right arrow or Space.');
  if (!has('prev')) return fail('Go back one step with the Left arrow.');
  if (!has('jump', '5')) return fail('Jump to slide 5: type 5, then press Enter.');
  if (!has('black')) return fail('Press B for a black screen, then B again.');
  if (!has('end')) return fail('Press Esc to end the show.');
  return ok;
}

export function checkComment({ deck }: PptCtx): CheckResult {
  const mine = deck.comments.filter((c) => c.author === 'You' && c.text.trim());
  if (!mine.length) return fail('Select something on a slide, then Review › New Comment.');
  const on = mine.find((c) => {
    const s = deck.slides.find((x) => x.id === c.slide);
    return s && /6\.5/.test(s.objs.map(objText).join(' ') + s.objs.map((o) => o.smart?.items.join(' ') ?? '').join(' '));
  });
  if (!on) return fail('Put the comment on a slide that shows the 6.5 hours of downtime.');
  if (!/@\w/.test(on.text)) return fail('Mention someone: type @ and a name, like @Kasun Perera.');
  return ok;
}

export function checkReply({ deck }: PptCtx): CheckResult {
  const p = deck.comments.find((c) => c.author === 'Partner');
  if (!p) return fail('Your partner’s comment is gone. Reset the deck to get it back.');
  if (!p.replies.some((r) => r.author === 'You' && r.text.trim())) return fail('Reply to your partner’s comment in the Comments pane.');
  if (!p.resolved) return fail('Now resolve the thread.');
  return ok;
}

export function checkAccessibility({ deck }: PptCtx): CheckResult {
  const errs = accessibilityIssues(deck).filter((i) => i.kind === 'error');
  if (errs.length) return fail(`Check Accessibility still lists ${errs.length === 1 ? 'an error' : `${errs.length} errors`}: ${errs[0].text}.`);
  return ok;
}

export function checkShareView(ctx: PptCtx): CheckResult {
  const all = pcmds(ctx.log, 'share');
  if (!all.length) return fail('Click Share at the top right.');
  if (!all.some((e) => (e.detail ?? '').split('|')[1] === 'view')) return fail('Share it as Can view, so your partner can read but not change it.');
  return ok;
}

export function checkPdf(ctx: PptCtx): CheckResult {
  return ran(ctx, 'pdf') || ran(ctx, 'print', (d) => d.includes('PDF')) ? ok : fail('File › Export › Download as PDF (or Print to PDF).');
}

export function checkHandouts(ctx: PptCtx): CheckResult {
  return ran(ctx, 'print', (d) => d.startsWith('handouts|3')) ? ok : fail('File › Print, choose Handouts with 3 slides per page, then Print.');
}

export function checkAllTitles({ deck }: PptCtx): CheckResult {
  const i = deck.slides.findIndex((s) => !slideTitle(s));
  return i < 0 ? ok : fail(`Slide ${i + 1} has no title. Use a layout with a title placeholder and type the title in it.`);
}

/** Pass when every check passes; the first failure's message otherwise. */
export function all(...checks: CheckResult[]): CheckResult {
  return checks.find((c) => !c.pass) ?? ok;
}
