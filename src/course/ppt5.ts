import { buildDeck, checkAccessibility, checkComment, checkHandouts, checkPdf, checkReply, checkShareView } from './pptData';
import type { PptModule } from './types';

const ppt5: PptModule = {
  id: 'p5',
  num: 5,
  app: 'ppt',
  course: 'ppt',
  title: 'Review, share & print',
  tagline: 'Comments, sharing, accessibility, PDF and handouts',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Comments and @mentions',
      body: [
        'Select text or an object, then **Review › New Comment** ([[Ctrl + Alt + M]]).',
        'Type **@** and a name: they get an email with a link to the comment.',
        'Reply in the thread, then **Resolve** it when it’s done.',
        'Comments never show in the Slide Show, but delete them before sending the deck outside the team.',
      ],
    },
    {
      title: 'Share and work together',
      body: [
        '**Share** › add names or copy a link. Choose **Can edit** or **Can view** before you send it.',
        'Several people can edit different slides at the same time.',
        '**File › Info › Version History** shows or restores older versions.',
      ],
      tip: 'Share links, not attachments: everyone works on the same file.',
    },
    {
      title: 'Check accessibility',
      body: [
        '**Review › Check Accessibility** lists issues and how to fix them.',
        'Give every slide a title, in the title placeholder, and make each one different.',
        'Add alt text to pictures and icons; mark purely decorative ones.',
      ],
    },
    {
      title: 'Save as PDF and print handouts',
      table: {
        head: ['Print option', 'What you get', 'Use it for'],
        rows: [
          ['Full Page Slides', 'One slide per page', 'Reading or checking the deck'],
          ['Notes Pages', 'Slide on top, your notes below', 'Your own copy when presenting'],
          ['Handouts', 'Several slides per page', 'Something for the audience to keep'],
        ],
      },
      tip: 'Final check before sending: spelling, slide titles, alt text, no comments left, PDF opened once.',
    },
  ],
  tasks: [
    {
      id: 'comment',
      title: 'Comment on the downtime and @mention someone',
      steps: [
        'Go to **Issues and actions** and click the bullets that show the 6.5 hours.',
        'Click **Review › New Comment**.',
        'Type `@Kasun can you confirm the 6.5 hours of downtime?` (pick Kasun Perera from the list) and post it.',
      ],
      hints: ['Typing @ opens a list of people.', 'The comment is attached to the slide you’re on.'],
      success: 'Kasun would get an email that links straight to your comment.',
      check: checkComment,
    },
    {
      id: 'reply',
      title: 'Reply to your partner and resolve the thread',
      steps: ['Open **Comments** (top right).', 'Click your partner’s comment, type a reply and click **Reply**.', 'Click **Resolve thread**.'],
      hints: ['Your partner’s comment is on Issues and actions.', 'Resolved threads stay in the file until you delete them.'],
      success: 'The conversation is answered and closed.',
      check: checkReply,
    },
    {
      id: 'access',
      title: 'Fix every accessibility error',
      steps: ['Click **Review › Check Accessibility**.', 'Click each error to go to it and fix it.'],
      hints: [
        'A slide without a title: delete the loose text box, give the slide a layout with a title placeholder (Home › Layout › Title Only), then type the title.',
        'A missing alt text: right-click the icon › View Alt Text.',
      ],
      success: 'No errors: everyone gets the same message, however they read it.',
      check: checkAccessibility,
    },
    {
      id: 'share',
      title: 'Share the deck as Can view',
      steps: ['Click **Share** at the top right.', 'Type `Partner`, choose **Can view**, and click **Send**.'],
      hints: ['Practice only: nothing is sent.', 'Can view lets people read but not change the deck.'],
      success: 'Your partner can read the deck but can’t change it.',
      check: checkShareView,
    },
    {
      id: 'pdf',
      title: 'Save a PDF',
      steps: ['Click **File › Export › Download as PDF**.'],
      hints: ['A PDF looks the same everywhere and can’t be changed by accident.'],
      success: 'A read-only copy for people who only need to read it.',
      check: checkPdf,
    },
    {
      id: 'handouts',
      title: 'Preview handouts, 3 slides per page',
      steps: ['Click **File › Print**.', 'Under Layout pick **Handouts** and **3 slides per page**.', 'Look at the preview, then click **Print**.'],
      hints: ['3 per page leaves lines beside each slide for the audience’s own notes.'],
      success: 'Handouts give the audience something to keep and write on.',
      check: checkHandouts,
    },
  ],
  build: () => buildDeck({ text: true, visuals: true, motion: true, review: true }),
};

export default ppt5;
