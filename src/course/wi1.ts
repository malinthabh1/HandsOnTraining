import { paras, textOf } from '../word/model';
import { styleDef } from '../word/plus';
import type { WordModule } from './types';
import { quizCheck } from './types';
import { cover, desk, did, headAt, no, NOTES, reportBody, yes } from './wiData';


const quiz = [
  {
    q: 'You change the font of Normal. What happens to a style that is based on Normal?',
    options: ['Nothing, each style stands alone', 'It changes too, unless it sets its own font', 'It is deleted'],
    answer: 1,
    why: 'A change to the parent flows down to every style based on it.',
  },
  {
    q: 'What does “Keep with next” do on a heading?',
    options: ['Keeps the heading on the same page as the text below it', 'Copies the heading to the next page', 'Links the heading to the contents'],
    answer: 0,
    why: 'It stops a heading from being left alone at the bottom of a page.',
  },
];

const wi1: WordModule = {
  id: 'wi1',
  num: 1,
  app: 'word',
  course: 'wordi',
  title: 'Styles & templates',
  tagline: 'Your own styles, numbered headings, themes and a template',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Desktop app, and six quick tricks',
      body: ['Word for the web is fine for reviewing and light edits. Section breaks, cross-references, mail merge, forms, Compare and macros need the **desktop app**. This practice shows its ribbon.'],
      keys: [
        ['F4', 'Repeat your last action: a style, a colour, a new row'],
        ['Alt + drag', 'Select a vertical block of text'],
        ['Ctrl + Alt + C / V', 'Copy and paste formatting only (Ctrl + Shift in older versions)'],
        ['Shift + F5', 'Go back to where you last edited'],
        ['=rand(3,4)', 'Type it and press Enter for sample text'],
      ],
      tip: 'Word also opens a PDF as an editable document (File › Open). Check the layout afterwards.',
    },
    {
      title: 'Change a style, not each paragraph',
      body: [
        '**Right-click a style** in the Home gallery › **Modify**: font, size, colour, spacing.',
        'Or format one paragraph as you like it, then right-click its style › **Update to Match Selection**. Every paragraph with that style follows.',
        '**New Style** in the Styles pane ([[Ctrl + Alt + Shift + S]]) makes your own, such as Note.',
      ],
      table: {
        head: ['Setting', 'Why it matters'],
        rows: [
          ['Based on', 'A change to the parent style flows down'],
          ['Style for following paragraph', 'Enter after a heading gives body text'],
          ['Keep with next', 'A heading never sits alone at the bottom of a page'],
          ['Space after', 'Replaces empty paragraphs'],
        ],
      },
    },
    {
      title: 'Numbered headings',
      body: [
        'Never type heading numbers. **Home › Multilevel List** › the choice that shows Heading 1 and Heading 2 numbers them 1, 1.1, 1.2, 2.',
        'Move a section and everything renumbers, cross-references too.',
      ],
    },
    {
      title: 'Themes and templates',
      body: [
        '**Design › Themes** changes the colours and fonts of every style at once. The same theme works in Excel and PowerPoint.',
        '**File › Save As › Word Template (.dotx)** keeps the styles, header and layout as a master. Opening a template starts a new untitled document, so the master stays clean.',
      ],
      tip: 'Keep the team’s template in a shared SharePoint library, with its owner and version on the last page.',
    },
  ],
  tasks: [
    {
      id: 'modify',
      title: 'Modify Heading 1',
      steps: ['On **Home**, right-click **Heading 1** in the Styles gallery › **Modify…**', 'Set the size to `18`, turn on **Bold** and check that **Keep with next** is ticked. Click **OK**.'],
      hints: ['You don’t need to select any text: you are changing the style itself.', 'The Styles Pane button also has Modify… next to each style.'],
      success: 'All six main headings changed at once.',
      check: ({ doc }) => {
        const s = styleDef(doc, 'Heading 1');
        if (s.size !== 18) return no('Set the size of the Heading 1 style to 18 (right-click it › Modify).');
        if (!s.b) return no('Turn on Bold in the Heading 1 style.');
        if (!s.keepNext) return no('Tick Keep with next in the Heading 1 style.');
        return yes;
      },
    },
    {
      id: 'match',
      title: 'Update Heading 2 to match',
      steps: ['Select the heading **Downtime**. Make it **Italic** and give it an **orange** font colour.', 'Right-click **Heading 2** in the gallery › **Update Heading 2 to Match Selection**.', 'Look at **Changeovers**: it changed too.'],
      hints: ['Keep the cursor in Downtime when you right-click the style.', 'The orange square is the last one in the Font Color menu.'],
      success: 'Format one example, then let the style copy it everywhere.',
      check: (ctx) => {
        const s = styleDef(ctx.doc, 'Heading 2');
        if (!did(ctx, 'styleMatch', (d) => d === 'Heading 2')) return no('Format the Downtime heading, then right-click Heading 2 › Update Heading 2 to Match Selection.');
        if (!s.i) return no('Heading 2 is not italic yet. Make Downtime italic, then update the style again.');
        if (s.color?.toLowerCase() !== '#ed7d31') return no('Heading 2 is not orange yet. Colour Downtime orange, then update the style again.');
        return yes;
      },
    },
    {
      id: 'note',
      title: 'Create a Note style',
      steps: ['Open the **Styles Pane** and click **New Style**.', 'Name it `Note`, based on **Normal**, with **Italic** on and the colour **Grey**. Click **OK**.'],
      hints: ['The Styles Pane button is beside the gallery on Home.', 'If you named it wrongly, make another one with the right name.'],
      success: 'A style of your own, ready in the gallery.',
      check: ({ doc }) => {
        const s = doc.styles?.Note;
        if (!s) return no('Make a new style called Note (Styles Pane › New Style).');
        const d = styleDef(doc, 'Note');
        if ((d.based ?? 'Normal') !== 'Normal') return no('Base the Note style on Normal.');
        if (!d.i || d.color !== '#595959') return no('The Note style should be italic and grey. Use Modify to change it.');
        return yes;
      },
    },
    {
      id: 'apply',
      title: 'Use Note three times, with F4',
      steps: ['Three paragraphs start with “Note:”. Click in the first one and click **Note** in the gallery.', 'Click in the second and press [[F4]]. Do the same for the third.'],
      hints: ['The notes are under Summary, Downtime and Plan for December.', 'F4 repeats the last thing you did, so apply the style first.'],
      success: 'F4 repeats almost anything: styles, colours, inserting rows.',
      check: (ctx) => {
        const left = NOTES.filter((n) => !paras(ctx.doc).some((p) => textOf(p.runs).trim() === n && p.cs === 'Note'));
        if (left.length) return no(`${left.length} of the three “Note:” paragraphs still need the Note style.`);
        if (!did(ctx, 'repeat')) return no('All three have the style. Now try F4: click in a note, apply Note, click in the next one and press F4.');
        return yes;
      },
    },
    {
      id: 'number',
      title: 'Number the headings, then move a section',
      steps: ['**Home › Multilevel List** (the 1.1 button) › **1 Heading 1, 1.1 Heading 2**.', 'Open **View › Navigation Pane** and drag **Issues and actions** onto **Output by line**, so it comes first.', 'See the numbers change by themselves.'],
      hints: ['Dropping a heading on another one puts its whole section above it.', 'The Multilevel List button is beside Numbering.'],
      success: 'Issues and actions is now 3, with 3.1 and 3.2. You typed no numbers.',
      check: ({ doc }) => {
        if (!doc.numbered) return no('Turn on the multilevel list that numbers Heading 1 and Heading 2.');
        const a = headAt(doc, 'Issues and actions');
        const b = headAt(doc, 'Output by line');
        if (a < 0 || b < 0) return no('A heading is missing. Undo or reset the document.');
        if (a > b) return no('Move Issues and actions above Output by line in the Navigation Pane.');
        return yes;
      },
    },
    {
      id: 'theme',
      title: 'Apply the company theme',
      steps: ['**Design › Themes › Company**.', 'The fonts and the heading colours that you did not set yourself follow the theme.'],
      hints: ['Your orange Heading 2 stays orange, because you gave that style its own colour.'],
      success: 'One click changes the look of the whole report.',
      check: ({ doc }) => (doc.theme === 'Company' ? yes : no('Choose Design › Themes › Company.')),
    },
    {
      id: 'template',
      title: 'Save it as a template',
      steps: ['**File › Save As**.', 'Name it `Monthly report template` and choose **Word Template (*.dotx)** as the type. Click **Save**.'],
      hints: ['Save as type is under the file name.'],
      success: 'Next month starts from File › New › Personal, with every style ready.',
      check: ({ doc }) => {
        if (doc.kind !== 'dotx') return no('Save the document as a Word Template (*.dotx) with File › Save As.');
        if (!/template/i.test(doc.name)) return no('Put the word “template” in the file name, so people know what it is.');
        return yes;
      },
    },
    {
      id: 'quiz',
      title: 'Check: how styles behave',
      steps: ['Answer the two questions.'],
      hints: ['Look at the table of settings in the lesson.'],
      success: 'Based on and Keep with next save the most repair work.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () => desk('Monthly report', [...cover(), ...reportBody({ notes: true })]),
};

export default wi1;
