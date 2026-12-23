import { baseSize, paraText } from '../ppt/model';
import type { Deck } from '../ppt/model';
import type { PptCtx } from '../ppt/ctx';
import { ACTION, at, bullets, desk, did, no, only, pcmds, pctChart, shows, withSections, yes } from './piData';
import { PLAN } from './pptData';
import { KPI } from './pi2';
import { backupSlide, issuesSlide, kpiSlide, titleSlide } from './pi3';
import type { CheckResult, PptModule } from './types';
import { quizCheck } from './types';

const quiz = [
  { q: 'You present in a Teams meeting. What gives you notes and gives the audience sharp slides?', options: ['Sharing your whole screen', 'PowerPoint Live', 'Sending the file in the chat'], answer: 1, why: 'You see notes and thumbnails. They see the slides in high quality.' },
  { q: 'People should be able to edit the handout in Word. Which export do you use?', options: ['PDF', 'Create Handouts', 'Animated GIF'], answer: 1, why: 'Create Handouts sends the slides and notes to a Word document.' },
];

const MGMT: [string, string][] = [
  [KPI, 'The month in three numbers'],
  [ACTION, 'L02 missed target by 9.5%'],
  ['Plan for December', 'Plan for December'],
];

export function checkCustom(ctx: PptCtx, want: string[]): CheckResult {
  const { deck } = ctx;
  const show = deck.shows?.find((s) => /management/i.test(s.name));
  if (!show) return no('Create a custom show: Slide Show › Custom Slide Show › New. Put “Management” in its name.');
  const miss = want.find((t) => !show.slides.includes(at(deck, t)?.id ?? ''));
  if (miss) return no(`Add the slide “${miss}” to the custom show.`);
  if (show.slides.length > want.length + 1) return no('Keep the custom show short: only the slides for management.');
  return shows(ctx.log).some((r) => r[0].action === 'start' && r[0].detail === `custom:${show.name}`) ? yes : no('Now run it: Custom Slide Show, pick the show, then Show.');
}

export const recorded = (d: Deck) => d.slides.filter((s) => s.rec);

const pi4: PptModule = {
  id: 'pi4',
  num: 4,
  app: 'ppt',
  course: 'ppti',
  title: 'Presenting like a pro',
  tagline: 'Presenter View, custom shows, timings, recording and export',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Presenter View',
      body: ['You see the notes, the next slide and a timer. The audience sees only the slide. **Slide Show › Monitor** chooses their screen. If the screens are the wrong way round, use **Swap displays**.'],
      keys: [
        ['Alt + F5', 'Start in Presenter View'],
        ['G', 'See all slides, then jump to any of them'],
        ['Ctrl + P', 'Pen'],
        ['Ctrl + L', 'Laser pointer'],
        ['E', 'Erase the pen marks'],
        ['B / W', 'Black or white screen'],
        ['J', 'Subtitles on or off'],
      ],
      tip: 'Subtitles show what you say, also in another language.',
    },
    {
      title: 'One deck, many audiences',
      body: [
        '**Custom Slide Show › New**: pick slides and put them in order. Good names say who it is for: “Management – 10 min”.',
        '**Set Up Slide Show**: loop the show, use timings, or **kiosk** mode for a screen on the production floor. In kiosk mode a click does nothing.',
        '**Rehearse Timings** keeps the time of each slide, so the slides move by themselves.',
      ],
    },
    {
      title: 'Record',
      body: [
        '**Record › From Beginning** records your voice and camera, slide by slide.',
        'A mistake on one slide? **Clear** that recording and record only that slide again.',
        '**Cameo** puts your live camera in the slide itself.',
      ],
      tip: 'Use a headset, a quiet room, and less than two minutes for each slide.',
    },
    {
      title: 'Present in Teams',
      body: [
        '**Share › PowerPoint Live** in the meeting. You see your notes and slides. The others see sharp slides, and the meeting uses less data than with a shared screen.',
        '**Standout** shows you in front of your slides.',
      ],
    },
    {
      title: 'Which export?',
      table: {
        head: ['Export', 'Use it for'],
        rows: [
          ['Video (MP4)', 'Training, and people who watch later'],
          ['PDF', 'Reading only'],
          ['Handouts in Word', 'Notes that people can edit'],
          ['PNG pictures', 'Posts, intranet and e-mail'],
          ['Animated GIF', 'A short moving picture that loops'],
        ],
      },
      tip: 'Full HD (1080p) is enough for most training videos.',
    },
  ],
  tasks: [
    {
      id: 'setup',
      title: 'Prepare the meeting room',
      steps: ['On the **Slide Show** tab, set **Monitor** to **Monitor 2 (Projector)**.', 'Keep **Use Presenter View** ticked.', 'Set **Subtitles** to a language your audience reads.'],
      hints: ['The three settings are at the right end of the Slide Show tab.'],
      success: 'Your notes stay on the laptop, and the slides go to the projector.',
      check: ({ deck }) => {
        const s = deck.setup;
        if (!s || !/projector/i.test(s.monitor)) return no('Set Monitor to Monitor 2 (Projector).');
        if (!s.presenter) return no('Tick Use Presenter View.');
        return s.subtitles ? yes : no('Choose a language for the subtitles.');
      },
    },
    {
      id: 'practise',
      title: 'Practise in Presenter View',
      steps: ['Press [[Alt + F5]].', 'Press [[G]] and click any slide to jump to it.', 'Press [[Ctrl + P]] and draw on the slide. Press [[E]] to erase it.', 'Press [[B]] for a black screen and [[B]] again. End with [[Esc]].'],
      hints: ['Do everything in the same show.', 'The buttons under the slide do the same as the keys.', 'With the pen on, the first Esc puts the pen away.'],
      success: 'You control the room without touching the mouse much.',
      check: (ctx) => {
        const runs = shows(ctx.log).filter((r) => r.some((e) => e.action === 'presenter'));
        if (!runs.length) return no('Start Presenter View with Alt + F5.');
        const need = [
          ['all', 'Press G to see all slides.'],
          ['jump', 'Press G, then click a slide to jump to it.'],
          ['pen', 'Press Ctrl + P for the pen.'],
          ['erase', 'Press E to erase the pen marks.'],
          ['black', 'Press B for a black screen.'],
          ['end', 'End the show with Esc.'],
        ] as const;
        const left = runs.map((r) => need.find(([a]) => !r.some((e) => e.action === a)));
        return left.some((x) => !x) ? yes : no(left[left.length - 1]![1]);
      },
    },
    {
      id: 'custom',
      title: 'A 10-minute show for management',
      steps: ['**Custom Slide Show › New**. Name it `Management – 10 min`.', 'Add three slides: **The month in three numbers**, **L02 missed target by 9.5%** and **Plan for December**.', 'Click **OK**, then **Show**, and go through it.'],
      hints: ['Tick the slides on the left, then click Add.', 'Up and Down change the order.'],
      success: 'One file, and each audience sees what it needs.',
      check: (ctx) => checkCustom(ctx, MGMT.map((m) => m[1])),
    },
    {
      id: 'kiosk',
      title: 'Prepare the screen on the production floor',
      steps: ['**Rehearse Timings**: go through all the slides, then answer **Yes** to save the timings.', '**Set Up Slide Show**: choose **Browsed at a kiosk** and **Using timings, if present**.'],
      hints: ['A few seconds for each slide is enough here.', 'Kiosk mode turns on the loop for you.'],
      success: 'The deck runs by itself all day, and nobody can stop it with a click.',
      check: ({ deck }) => {
        const i = deck.slides.findIndex((s) => !s.hidden && !s.timing);
        if (i >= 0) return no(`Slide ${i + 1} has no timing. Rehearse Timings from the first slide to the last, and save.`);
        if (!deck.setup?.kiosk) return no('Choose Browsed at a kiosk in Set Up Slide Show.');
        if (!deck.setup.loop) return no('Turn on Loop continuously in Set Up Slide Show.');
        return deck.setup.timings ? yes : no('Choose Using timings, if present, in Set Up Slide Show.');
      },
    },
    {
      id: 'record',
      title: 'Record two slides, then redo one',
      steps: ['**Record › From Beginning**. Keep **Camera** on and click the red button.', 'Talk through slides 1 and 2 (Right arrow), then stop and click **Edit**.', 'You made a mistake on slide 2: **Clear Video › Clear Recording on Current Slide**, then **From Current Slide** to record it again.'],
      hints: ['Your camera and microphone are not used in this practice.', 'Click slide 2 before you clear.'],
      success: 'You fix one slide without starting again.',
      check: (ctx) => {
        const rec = recorded(ctx.deck);
        const cl = ctx.log.map((e, i) => (e.type === 'cmd' && e.name === 'clearRec' && e.detail === 'slide' ? i : -1)).filter((i) => i >= 0);
        if (rec.length < 2 && !cl.length) return no(`Record two slides (${rec.length} of 2).`);
        if (rec.some((s) => !s.rec!.cam) && rec.length) return no('Record with the camera on.');
        if (!cl.length) return no('Now clear the recording on one slide and record that slide again.');
        if (!ctx.log.slice(cl[0]).some((e) => e.type === 'cmd' && e.name === 'record')) return no('The slide is empty now. Record it again with From Current Slide.');
        return rec.length >= 2 ? yes : no(`Record two slides (${rec.length} of 2).`);
      },
    },
    {
      id: 'cameo',
      title: 'Put your camera in the slide',
      steps: ['On the title slide: **Insert › Cameo**.', 'It lands in a corner. Check that it covers no text, or drag it somewhere better.'],
      hints: ['Cameo is also on the Record tab.'],
      success: 'People see who is talking, in a place you chose.',
      check: ({ deck }) => {
        const s = deck.slides.find((x) => x.objs.some((o) => o.kind === 'cameo'));
        if (!s) return no('Insert a Cameo on the title slide.');
        const c = s.objs.find((o) => o.kind === 'cameo')!;
        const hit = s.objs.some((o) => {
          const len = Math.max(0, ...(o.paras ?? []).map((p) => paraText(p).trim().length));
          if (o === c || !len) return false;
          // The title boxes are wider than their centred text, so go by the text.
          const w = o.kind === 'title' || o.kind === 'subtitle' ? Math.min(o.w, ((len * baseSize(o, 0, s.layout) * 0.55) / (deck.size === '4:3' ? 720 : 960)) * 100) : o.w;
          const x = o.x + (o.w - w) / 2;
          return c.x < x + w && x < c.x + c.w && c.y < o.y + o.h && o.y < c.y + c.h;
        });
        return hit ? no('The camera covers text. Drag it to a free corner.') : yes;
      },
    },
    {
      id: 'export',
      title: 'Export a video and handouts',
      steps: ['**File › Export: Create a Video**: **Full HD (1080p)**, **Use Recorded Timings and Narrations**.', '**File › Export: Create Handouts**: **Notes next to slides**.'],
      hints: ['Record something first, or the timings choice is grey.', 'No file is made in this practice.'],
      success: 'A video for people who missed the meeting, and notes for people who were there.',
      check: (ctx) => {
        const v = pcmds(ctx.log, 'video-export');
        if (!v.length) return no('Create a video from the File menu.');
        if (!v.some((e) => e.detail?.startsWith('1080p'))) return no('Choose Full HD (1080p) for the video.');
        if (!v.some((e) => e.detail === '1080p|yes')) return no('Choose Use Recorded Timings and Narrations.');
        return did(ctx, 'handouts', (d) => d === 'Notes next to slides') ? yes : no('Create the handouts with notes next to the slides.');
      },
    },
    {
      id: 'quiz',
      title: 'Check: share it the right way',
      steps: ['Answer the two questions.'],
      hints: ['Look at the export table in the lesson.'],
      success: 'The right format for each audience.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () => fullDeck(),
};

/** The finished review with sections and notes, before anyone presents it. */
export function fullDeck(extra: Partial<Deck> = {}): Deck {
  const chart = only(ACTION, { notes: 'L02 reached 90.5%. The reason is one needle-bar breakdown. The other four lines are close to target or above it.' });
  chart.objs.push(pctChart('Bar chart: L02 reached 90.5% of target, the lowest of five lines'));
  const plan = bullets('Plan for December', PLAN, { notes: 'Three actions. Ask for the budget for spare needle bars.' });
  const backup = { ...backupSlide(), hidden: true };
  const d = desk([titleSlide(), kpiSlide(), chart, issuesSlide(), plan, only('Questions?', { notes: 'Leave three minutes for questions.' }), backup], extra);
  return withSections(d, [
    [KPI, 'Results'],
    ['Issues and actions', 'Issues'],
    ['Plan for December', 'Plan'],
  ]);
}
export default pi4;
