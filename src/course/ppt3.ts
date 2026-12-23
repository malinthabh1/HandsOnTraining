import { buildDeck, checkAlt, checkDesigner, checkIcons, checkSmartArt, checkTable, checkTableStyle, checkTheme } from './pptData';
import type { PptModule } from './types';

const ppt3: PptModule = {
  id: 'p3',
  num: 3,
  app: 'ppt',
  course: 'ppt',
  title: 'Design & visuals',
  tagline: 'Themes, Designer, pictures, icons, shapes, tables and SmartArt',
  minutes: 20,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Themes and Designer',
      body: [
        '**Design › Themes** sets fonts, colours and layouts for every slide at once. Pick it first, then don’t format slide by slide.',
        '**Variants** offer other colour sets for the same theme.',
        '**Design › Designer** suggests layouts for the content on a slide. Click one to apply it. It works best with placeholders and a picture.',
      ],
      tip: 'Use your company template when there is one.',
    },
    {
      title: 'Pictures and icons',
      table: {
        head: ['To', 'Do this'],
        rows: [
          ['Insert a picture', 'Insert › Pictures, or Stock Images'],
          ['Insert an icon', 'Insert › Icons. Recolour it with Graphics Format › Graphics Fill'],
          ['Resize', 'Drag a corner handle: it keeps the proportions'],
          ['Alt text', 'Right-click › View Alt Text. Describe it for screen-reader users'],
        ],
      },
    },
    {
      title: 'Shapes, alignment and order',
      body: [
        '**Insert › Shapes.** Hold Shift for a perfect square, circle or straight line.',
        'Select several things (Shift + click), then **Arrange › Align**: Align Left, Align Top, Distribute Horizontally…',
        '**Ctrl + G** groups items so they move as one. **Bring Forward / Send Backward** change which sits on top.',
      ],
    },
    {
      title: 'Tables, charts and SmartArt',
      body: [
        '**Insert › Table** for exact figures. Pick a Table Design style and right-align the numbers.',
        '**Charts** are inserted in the desktop app; charts made there show fine in the browser.',
        '**SmartArt** turns a list into a process, cycle or hierarchy. Select a bulleted list and use **Home › Convert to SmartArt**.',
      ],
      tip: 'Pasting tab-separated lines (from Excel or a text box) into a table cell fills the cells for you.',
    },
  ],
  tasks: [
    {
      id: 'theme',
      title: 'Apply a theme and a variant',
      steps: ['Open the **Design** tab and click a theme.', 'Then pick one of the **Variants** next to it.'],
      hints: ['Every slide changes at once: that’s the point of a theme.', 'Variants change the colours, not the layout.'],
      success: 'One click changed the look of every slide, and they still match.',
      check: checkTheme,
    },
    {
      id: 'designer',
      title: 'Try Designer on the title slide',
      steps: ['Select slide 1.', 'Click **Design › Designer**.', 'Click one of the suggestions.'],
      hints: ['Designer opens as a pane on the right.', 'It works with the placeholders and the picture already on the slide.'],
      success: 'Designer gave the title slide a professional layout in seconds.',
      check: checkDesigner,
    },
    {
      id: 'table',
      title: 'Put the figures in a table',
      steps: [
        'Go to **Output by line**. Copy the lines of the figures text box: click in it, [[Ctrl + A]], [[Ctrl + C]].',
        'Click the border of the text box and press [[Delete]].',
        'Click **Insert › Table** and pick **4 × 6**.',
        'Click the first cell and paste ([[Ctrl + V]]): the figures fill the table.',
      ],
      hints: ['The lines are tab-separated, so each value lands in its own cell.', 'You can also type the values; Tab moves to the next cell.'],
      success: 'A table makes exact figures easy to read and compare.',
      check: checkTable,
    },
    {
      id: 'tstyle',
      title: 'Style the table and right-align the numbers',
      steps: [
        'Click the table, then pick a style on **Table Design › Table Styles**.',
        'Drag over the number cells (Output, Target and % of target).',
        'Click **Align Right** ([[Ctrl + R]]).',
      ],
      hints: ['Right-aligned numbers line up their digits, so they’re easy to compare.', 'Include the header row if you like: right-aligned headers sit above their numbers.'],
      success: 'Numbers line up by their digits.',
      check: checkTableStyle,
    },
    {
      id: 'icons',
      title: 'Add an icon to each highlight',
      steps: [
        'On **Highlights**, select the bullets box and drag its left edge to the right to make room.',
        'Click **Insert › Icons** and add three icons: one per highlight.',
        'Drag each icon beside its highlight, one below the other.',
        'Give them a theme colour: **Graphics Format › Graphics Fill**.',
        'Select all three (Shift + click) and click **Arrange › Align › Align Left**.',
      ],
      hints: ['New icons appear side by side in the middle of the slide.', 'If they are too tall for the lines, drag a corner to make them smaller.'],
      success: 'The icons line up and match the theme.',
      check: checkIcons,
    },
    {
      id: 'alt',
      title: 'Add alt text to every picture and icon',
      steps: ['Right-click each picture and icon › **View Alt Text**.', 'Describe what it shows, or tick **Mark as decorative** if it adds nothing.'],
      hints: ['The title slide picture needs alt text too.', 'Review › Check Accessibility lists any you missed.'],
      success: 'Screen-reader users now get the same message.',
      check: checkAlt,
    },
    {
      id: 'smart',
      title: 'Turn the December plan into a SmartArt process',
      steps: ['On **Plan for December**, click in the bullets.', 'Click **Home › Convert to SmartArt** and pick **Basic Process**.'],
      hints: ['A plan is a sequence of steps, so a process layout fits.', 'Insert › SmartArt works too: then type the steps in the text pane and delete the bullets.'],
      success: 'The plan reads as steps at a glance.',
      check: checkSmartArt,
    },
  ],
  build: () => buildDeck({ text: true }),
};

export default ppt3;
