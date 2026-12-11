import { buildDeck, checkAnimation, checkCoach, checkPresent, checkSummaryNotes, checkTransitions } from './pptData';
import type { PptModule } from './types';

const ppt4: PptModule = {
  id: 'p4',
  num: 4,
  app: 'ppt',
  course: 'ppt',
  title: 'Animation & presenting',
  tagline: 'Transitions, animations, speaker notes, Slide Show and Speaker Coach',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Transitions',
      body: [
        'A transition is the effect between slides. Pick a subtle one on the **Transitions** tab, such as Fade or Push.',
        'Click **Apply To All**: one transition for the whole deck looks planned, not random.',
        '**Morph**: duplicate a slide, move or resize things on the copy, then apply Morph to it. PowerPoint animates the change.',
      ],
      tip: 'Movement should help the audience follow, never distract.',
    },
    {
      title: 'Animations',
      body: [
        'Select a placeholder, picture or shape, then pick an entrance: **Appear** or **Fade**.',
        '**Effect Options › By Paragraph** reveals bullets one at a time as you talk.',
        'The numbered tags show the click order. **Start**: On Click, With Previous or After Previous.',
      ],
    },
    {
      title: 'Speaker notes',
      body: [
        'Write prompts, not a script: the details you’ll say, so the slide can stay short.',
        'Desktop **Presenter View** shows your notes, the next slide and a timer; the audience sees only the slide.',
        'In the browser, print **Notes Pages** to have them on paper.',
      ],
    },
    {
      title: 'Keys during the show',
      keys: [
        ['Right arrow / Space', 'Next slide or animation'],
        ['Left arrow', 'Back one step'],
        ['5 + Enter', 'Jump to slide 5'],
        ['B / W', 'Black / white screen; press again to come back'],
        ['Esc', 'End the show'],
      ],
    },
    {
      title: 'Rehearse with Speaker Coach',
      body: [
        '**Slide Show › Rehearse with Coach.** Talk through the deck as if the audience were there.',
        'The report covers pace, filler words, repeated phrases and reading the slide text. Fix one thing and try again.',
      ],
      tip: 'In this practice nothing is recorded: the coach shows a sample report.',
    },
  ],
  tasks: [
    {
      id: 'transition',
      title: 'Apply one transition to every slide',
      steps: ['Open the **Transitions** tab and pick **Fade** or **Push**.', 'Click **Apply To All**.'],
      hints: ['Preview plays it on the current slide.', 'Apply To All copies the transition and its duration to every slide.'],
      success: 'Every slide moves the same way: calm and planned.',
      check: checkTransitions,
    },
    {
      id: 'anim',
      title: 'Reveal the highlights one by one',
      steps: ['On **Highlights**, click the border of the bullets box.', 'On the **Animations** tab pick **Fade**.', 'Click **Effect Options › By Paragraph**.'],
      hints: ['Numbered tags 1, 2, 3 appear next to the bullets.', 'Play the slide in the show to see it.'],
      success: 'The audience listens to the point you’re on instead of reading ahead.',
      check: checkAnimation,
    },
    {
      id: 'notes',
      title: 'Write speaker notes for Summary',
      steps: ['Select **Summary** and open the notes pane (**Notes** on the status bar).', 'Type the details you’ll say: the output figure, the lines on target, and why L02 fell short.'],
      hints: ['About 12 words or more, with the figures.', 'Prompts, not a script: short phrases are fine.'],
      success: 'The figures are in your notes, so the slide can stay short.',
      check: (ctx) => checkSummaryNotes(ctx),
    },
    {
      id: 'coach',
      title: 'Rehearse with Speaker Coach',
      steps: ['Click **Slide Show › Rehearse with Coach**.', 'Talk through at least three slides (Right arrow to move on).', 'Press [[Esc]] and read the report.'],
      hints: ['Nothing is recorded in this practice.', 'Rehearse once before every real presentation.'],
      success: 'The report shows what to work on: one thing at a time.',
      check: checkCoach,
    },
    {
      id: 'present',
      title: 'Present it and practise the keys',
      steps: [
        'Click **Slide Show › From Beginning**.',
        'Go forward with the **Right arrow** and back with the **Left arrow**.',
        'Type [[5]] then [[Enter]] to jump to slide 5.',
        'Press [[B]] for a black screen, then [[B]] again.',
        'Press [[Esc]] to end.',
      ],
      hints: ['Black screen puts all the attention on you.', 'All of this in one show: start again if you ended early.'],
      success: 'You can move around the show without the mouse.',
      check: checkPresent,
    },
  ],
  build: () => buildDeck({ text: true, visuals: true, noSummaryNotes: true }),
};

export default ppt4;
