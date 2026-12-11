import { buildDeck, checkIndents, checkOddLook, checkOrder, checkOutputLayout, checkQuestions, checkSpelling, checkSummaryNotes, checkSummaryShort, checkWidescreen } from './pptData';
import type { PptModule } from './types';

const ppt2: PptModule = {
  id: 'p2',
  num: 2,
  app: 'ppt',
  course: 'ppt',
  title: 'Slides & text',
  tagline: 'Layouts and placeholders, organising slides, and text people can read',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Layouts and placeholders',
      body: [
        '**Home › New Slide** and pick a layout. **Home › Layout** changes an existing slide.',
        'Type in the **placeholders**, the dotted boxes. They keep size and position the same on every slide.',
        '**Avoid loose text boxes** for titles: Designer, the outline and screen readers only understand placeholders.',
      ],
      tip: 'Rule: always type the slide title in the title placeholder.',
    },
    {
      title: 'Organising slides',
      table: {
        head: ['To', 'Do this'],
        rows: [
          ['Add a slide', 'Home › New Slide, or Ctrl + M'],
          ['Duplicate', 'Right-click a thumbnail › Duplicate Slide'],
          ['Reorder', 'Drag thumbnails, or use Slide Sorter'],
          ['Hide', 'Right-click › Hide Slide: it stays in the file but is skipped in the show'],
          ['Delete', 'Select the thumbnail and press Delete. Ctrl + Z brings it back'],
        ],
      },
    },
    {
      title: 'Writing slide text people can read',
      body: [
        '**One idea per slide.** The title says the point.',
        '**Short bullets:** a few words each, about 6 at most.',
        '**Details go in the notes:** say them, don’t show them.',
      ],
      keys: [
        ['Tab', 'Move a bullet one level in'],
        ['Shift + Tab', 'Move a bullet one level out'],
      ],
    },
    {
      title: 'Formatting text',
      keys: [
        ['Ctrl + B / I / U', 'Bold, italic, underline'],
        ['Ctrl + Shift + > / <', 'Bigger / smaller text'],
        ['Ctrl + L / E / R', 'Align left / centre / right'],
        ['Ctrl + Space', 'Clear text formatting'],
      ],
      body: [
        'Use the theme fonts and colours: they change together with the theme.',
        'Text that looks different from the rest usually came from copy and paste. **Format Painter** copies the right look onto it.',
      ],
    },
  ],
  tasks: [
    {
      id: 'size',
      title: 'Make the slides widescreen',
      steps: ['Open **Design › Slide Size**.', 'Pick **Widescreen (16:9)**.'],
      hints: ['Older decks are 4:3. Screens and Teams are 16:9.'],
      success: 'Widescreen fills a modern screen with no black bars.',
      check: checkWidescreen,
    },
    {
      id: 'layout',
      title: 'Give Output by line a real title',
      steps: [
        'Select the **Output by line** slide. Its title is a loose text box on a Blank slide.',
        'Click the old text box border and press [[Delete]].',
        'Open **Home › Layout** and pick **Title Only**.',
        'Click in the new title placeholder and type `Output by line`.',
      ],
      hints: ['Click the edge of the old text box (not its text) to select the whole box, then press Delete.', 'The title placeholder says “Click to add title” until you type in it.'],
      success: 'Now the slide has a real title: screen readers, Designer and the outline can find it.',
      check: checkOutputLayout,
    },
    {
      id: 'summary',
      title: 'Turn the Summary paragraph into short bullets',
      steps: [
        'On **Summary**, rewrite the paragraph as **three or four short bullets** (about 6 words each). For example: `99.4% of target`, `57,650 vs 58,000 pieces`, `3 of 5 lines on target`, `L02 short: breakdown`.',
        'Open the **notes pane** and put the details there: the figures and why L02 fell short.',
      ],
      hints: ['Press Enter between points to make each one its own bullet.', 'Cut the long sentence (Ctrl + X), paste it into the notes (Ctrl + V), then type the short bullets.'],
      success: 'The slide is something to look at, and the notes hold what you’ll say.',
      check: (ctx) => {
        const a = checkSummaryShort(ctx);
        return a.pass ? checkSummaryNotes(ctx) : a;
      },
    },
    {
      id: 'indent',
      title: 'Move the Action lines one level in',
      steps: ['On **Issues and actions**, click in each line that starts with **Action**.', 'Press [[Tab]] to move it one level in.'],
      hints: ['Click at the start of the line, then press Tab.', 'Shift + Tab moves a line back out.'],
      success: 'Each action now sits under the issue it fixes.',
      check: checkIndents,
    },
    {
      id: 'painter',
      title: 'Fix the odd-looking highlight with Format Painter',
      steps: [
        'On **Highlights**, one bullet looks different: it was pasted from an email.',
        'Click in a normal bullet, then click **Home › Format Painter**.',
        'Drag over the odd bullet to paint the right look onto it.',
      ],
      hints: ['Format Painter copies a look, not text.', 'Or select the odd text and press Ctrl + Space to clear its formatting.'],
      success: 'All the bullets match again.',
      check: checkOddLook,
    },
    {
      id: 'spelling',
      title: 'Fix the three spelling mistakes',
      steps: ['Open **Review › Spelling**, or right-click any word with a red underline.', 'Fix all three mistakes.'],
      hints: ['They are all on the Summary slide, if you haven’t rewritten it yet.', 'The Spelling pane walks you through each one.'],
      success: 'No spelling mistakes left.',
      check: checkSpelling,
    },
    {
      id: 'order',
      title: 'Move Issues and actions before the plan',
      steps: ['In the thumbnails, drag **Issues and actions** above **Plan for December**.'],
      hints: ['Or switch to Slide Sorter (View tab) and drag the tile.', 'You can also select the thumbnail and press Ctrl + Up.'],
      success: 'The story now goes: what happened, what we’ll do about it, then the plan.',
      check: checkOrder,
    },
    {
      id: 'questions',
      title: 'Add a Questions? slide at the end',
      steps: ['Click the last thumbnail.', 'Press [[Ctrl + M]] (or **Home › New Slide**) and pick **Title Only**.', 'Type `Questions?` in the title.'],
      hints: ['A new slide goes after the one you selected.', 'Home › New Slide ▾ shows all the layouts.'],
      success: 'A clear ending, and a slide to leave up while people ask.',
      check: checkQuestions,
    },
  ],
  build: () => buildDeck({}),
};

export default ppt2;
