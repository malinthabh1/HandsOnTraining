import { textOf } from '../word/model';
import { fieldsOf, ifValue, LIST, mergeCode, mergeValue } from '../word/plus';
import type { WordModule } from './types';
import { quizCheck } from './types';
import { desk, did, no, paraWith, yes } from './wiData';
import { B } from './wordData';

const quiz = [
  {
    q: 'After the merge, the output shows 12170 instead of 12,170. What fixes it?',
    options: ['Type the comma in Excel', 'Add the switch \\# "#,##0" to the merge field', 'Change the font of the field'],
    answer: 1,
    why: 'Merged numbers arrive without their Excel format. The \\# switch formats them in Word.',
  },
  {
    q: 'You merge a sheet of address labels. The first label is ready. What next?',
    options: ['Copy and paste it into each label', 'Click Update Labels', 'Print it many times'],
    answer: 1,
    why: 'Update Labels copies the layout of the first label to all the others.',
  },
  {
    q: 'Which Excel list works best for a merge?',
    options: ['One header row, one row per person, no blank rows', 'Two header rows with merged cells', 'One sheet for each person'],
    answer: 0,
    why: 'Word reads one row as one letter, and the header row gives the field names.',
  },
];

const wi4: WordModule = {
  id: 'wi4',
  num: 4,
  app: 'word',
  course: 'wordi',
  title: 'Mail merge',
  tagline: 'One letter, a personal copy for every line supervisor',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'How it works',
      body: ['**Main document** + **data source** = one personal copy per row. The data source is usually an Excel table: one row per person, one column per field.'],
      table: {
        head: ['FirstName', 'Line', 'Output', 'Target'],
        rows: [
          ['Kasun', 'L01', '12170', '12000'],
          ['Rania', 'L02', '9950', '11000'],
        ],
      },
      tip: 'Keep the headers short, with no spaces, and close the Excel file while you merge.',
    },
    {
      title: 'The four steps',
      body: [
        '**Start Mail Merge › Letters** (or E-mail Messages, Labels).',
        '**Select Recipients › Use an Existing List**. **Edit Recipient List** leaves people out.',
        '**Insert Merge Field** where the data goes.',
        '**Preview Results**, then **Finish & Merge › Edit Individual Documents** to check every letter before you print or send.',
      ],
    },
    {
      title: 'Number and date switches',
      body: ['Numbers and dates arrive without their Excel format. Right-click the field › **Edit Field** (or **Toggle Field Codes**) and add a switch.'],
      table: {
        head: ['Field code', 'Shows'],
        rows: [
          ['MERGEFIELD Output', '12170'],
          ['MERGEFIELD Output \\# "#,##0"', '12,170'],
          ['MERGEFIELD ReviewDate', '12/1/2026'],
          ['MERGEFIELD ReviewDate \\@ "d MMMM yyyy"', '1 December 2026'],
        ],
      },
      tip: 'In a date switch, MMMM in capitals means month. Small mm means minutes.',
    },
    {
      title: 'Rules, emails and labels',
      body: [
        '**Rules › If…Then…Else** writes a different sentence for each person, from their own data.',
        'Emails need an **Email** column and Outlook. Labels: design the first one, then **Update Labels**.',
        'Save the merged letters under a new name. The main document keeps the fields for next month.',
      ],
      tip: 'Real Word treats Compare to as plain text. To compare with another field, type 0 there, press Alt + F9, select the 0 and insert the merge field in its place.',
    },
  ],
  tasks: [
    {
      id: 'connect',
      title: 'Start the merge and connect the list',
      steps: ['**Mailings › Start Mail Merge › Letters**.', '**Select Recipients › Use an Existing List**, choose **Line supervisors.xlsx**.'],
      hints: ['Until the list is connected, Insert Merge Field stays grey.'],
      success: 'The letter now knows five people.',
      check: ({ doc }) => {
        if (doc.merge?.kind !== 'letters') return no('Choose Mailings › Start Mail Merge › Letters.');
        if (!doc.merge.source) return no('Connect the Excel list: Select Recipients › Use an Existing List.');
        return yes;
      },
    },
    {
      id: 'recipients',
      title: 'Leave out the person on leave',
      steps: ['**Edit Recipient List**. Look at the **Status** column.', 'Untick the person who is on leave. Click **OK**.'],
      hints: ['Only one person is on leave.'],
      success: 'Four letters to make. The Excel list itself has not changed.',
      check: ({ doc }) => {
        if (!doc.merge?.source) return no('Connect the Excel list first.');
        const want = LIST.flatMap((r, i) => (r.Status === 'On leave' ? [i] : []));
        const { skip } = doc.merge;
        if (want.some((i) => !skip.includes(i))) return no('Untick the person whose status is On leave.');
        if (skip.length > want.length) return no('Only the person on leave should be unticked. Tick the others again.');
        return yes;
      },
    },
    {
      id: 'fields',
      title: 'Insert the merge fields',
      steps: ['Select `[name]` and choose **Insert Merge Field › FirstName**.', 'Do the same for `[line]`, `[output]`, `[target]` and `[date]` (use ReviewDate).', 'Leave `[result]` for a later task.'],
      hints: ['Select the brackets too, so they disappear.', 'A merge field looks like «FirstName» in the letter.'],
      success: 'Five fields, one letter for everyone.',
      check: ({ doc }) => {
        const places: [string, string, string][] = [
          ['Dear', 'FirstName', '[name]'],
          ['Here are the November figures', 'Line', '[line]'],
          ['Output was', 'Output', '[output]'],
          ['Output was', 'Target', '[target]'],
          ['We will review', 'ReviewDate', '[date]'],
        ];
        for (const [start, field, mark] of places) {
          const p = paraWith(doc, start);
          if (!p) return no(`The line that starts “${start}” is missing. Undo or reset the document.`);
          if (!p.runs.some((r) => r.field === 'merge' && mergeCode(r.arg ?? '').name === field)) return no(`Put the ${field} field in place of ${mark}.`);
          if (textOf(p.runs).includes(mark)) return no(`Delete the ${mark} text that is left.`);
        }
        return yes;
      },
    },
    {
      id: 'switches',
      title: 'Format the numbers and the date',
      steps: ['Right-click the **Output** field › **Edit Field…** and add ` \\# "#,##0"` after the name.', 'Do the same for **Target**.', 'For **ReviewDate**, add ` \\@ "d MMMM yyyy"`.'],
      hints: ['Preview Results shows whether it worked: 12,170 and 1 December 2026.', 'Use straight quotes and capital M for the month.'],
      success: 'Merged numbers and dates look like the rest of your report.',
      check: ({ doc }) => {
        const f = fieldsOf(doc, 'merge');
        for (const [n, want] of [['Output', '12,170'], ['Target', '12,000'], ['ReviewDate', '1 December 2026']] as const) {
          const mine = f.filter((r) => mergeCode(r.arg ?? '').name === n);
          if (!mine.length) return no(`Insert the ${n} merge field first.`);
          const bad = mine.find((r) => mergeValue(LIST[0], r.arg ?? '') !== want);
          if (bad) return no(`The ${n} field should show ${want} for Kasun. Now it shows ${mergeValue(LIST[0], bad.arg ?? '') || 'nothing'}.`);
        }
        return yes;
      },
    },
    {
      id: 'rule',
      title: 'A different sentence for each result',
      steps: [
        'Select `[result]`. **Rules › If…Then…Else**.',
        'Field **Output**, **Greater than or equal**, compare to `Target`.',
        'Insert this text: `Well done, target met.` Otherwise: `Let us review the plan together.`',
      ],
      hints: ['Type Target in Compare to, so each person is compared with their own target. In real Word this box takes plain text only: see the tip in the lesson.', 'Choose “Greater than or equal”, not “Greater than”.'],
      success: 'Kasun and Nimal get thanks; Rania and Ayesha get an offer to review.',
      check: ({ doc }) => {
        const r = fieldsOf(doc, 'if')[0];
        if (!r) return no('Insert an If…Then…Else rule in place of [result].');
        const good = ifValue(LIST[0], r.arg ?? '');
        const low = ifValue(LIST[1], r.arg ?? '');
        if (!/target met/i.test(good)) return no('Kasun met the target, so the letter should say “target met”. Delete the rule and check the field, the comparison and the two texts.');
        if (!/review/i.test(low)) return no('Rania missed the target, so the letter should offer to review the plan. Delete the rule and check it.');
        if (!/target met/i.test(ifValue({ ...LIST[0], Output: '11000', Target: '11000' }, r.arg ?? ''))) return no('Someone who makes exactly the target also met it. Use Greater than or equal, compared to Target.');
        if (paraWith(doc, '[result]')) return no('Delete the [result] text that is left.');
        return yes;
      },
    },
    {
      id: 'preview',
      title: 'Preview a few letters',
      steps: ['Click **Preview Results**.', 'Use **Next Record** to see at least three people. Read the whole letter each time.'],
      hints: ['Look for missing spaces beside the fields, wrong numbers and strange dates.'],
      success: 'Two minutes here saves an embarrassing letter.',
      check: (ctx) => {
        const seen = LIST.filter((r) => did(ctx, 'preview', (d) => d === r.FirstName)).length;
        if (!seen) return no('Click Preview Results on the Mailings tab.');
        if (seen < 3) return no('Look at three people or more with Next Record.');
        return yes;
      },
    },
    {
      id: 'finish',
      title: 'Finish and merge',
      steps: ['**Finish & Merge › Edit Individual Documents**.', 'Check the four letters.'],
      hints: ['Do the recipients, fields and rule tasks first.', 'If you change the letter afterwards, merge again.'],
      success: 'Four personal letters from one document.',
      check: (ctx) => {
        if (!did(ctx, 'finishMerge')) return no('Choose Finish & Merge › Edit Individual Documents.');
        if (!did(ctx, 'finishMerge', (d) => d === '4')) return no('The merge should make four letters. Check Edit Recipient List, then merge again.');
        if (!fieldsOf(ctx.doc, 'if').length || fieldsOf(ctx.doc, 'merge').length < 5) return no('Some fields are missing from the letter. Finish the fields and rule tasks, then merge again.');
        return yes;
      },
    },
    {
      id: 'quiz',
      title: 'Check: common problems',
      steps: ['Answer the three questions.'],
      hints: ['The switches lesson has the first answer.'],
      success: 'A clean list, a preview, then finish.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () =>
    desk('Letter to line supervisors', [
      B('Production Planning', 12),
      B('Dear [name],', 12),
      B('Here are the November figures for line [line].'),
      B('Output was [output] pieces against a target of [target].'),
      B('[result]'),
      B('We will review the December plan with you on [date].'),
      B('Thank you for your work this month.', 12),
      B('Production Planning'),
    ]),
};

export default wi4;
