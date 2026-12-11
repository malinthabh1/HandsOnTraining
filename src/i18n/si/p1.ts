import type { ModuleSi } from '../course';
import { PPT_MSGS } from './ppt-msgs';

const p1: ModuleSi = {
  title: 'ආරම්භ කිරීම',
  tagline: 'PowerPoint window එක, OneDrive එකට save කිරීම, views සහ show එක ආරම්භ කිරීම',
  learn: [
    {
      title: 'PowerPoint window එක',
      body: [
        '**AutoSave සහ file නම** ඉහළ වම් පැත්තේ ඇත. File එක OneDrive හෝ SharePoint හි ඇති විට AutoSave on වේ.',
        '**Ribbon** එක Word හි මෙන්ම ක්‍රියා කරයි, මෙහිදී වැදගත් tabs තුනක් සමඟ: **Design**, **Transitions** සහ **Slide Show**.',
        'වම් පැත්තේ **thumbnails** සෑම slide එකක්ම පිළිවෙළින් පෙන්වයි. අනුපිළිවෙළ වෙනස් කිරීමට drag කරන්න; තවත් දේ සඳහා right-click කරන්න.',
        'Slide එකට යටින් ඇති **notes pane** එකේ ඔබ කියන්නට සැලසුම් කරන දේ තිබේ. Audience එකට එය කිසිදා නොපෙනේ.',
        'පහළ දකුණේ: **views** සහ වත්මන් slide එකේ සිට ඉදිරිපත් කිරීම ආරම්භ කරන **Slide Show** button එක.',
      ],
      tip: 'මෙම පුහුණුව PowerPoint for the web මෙන් ක්‍රියා කරයි. පාඨමාලාවේ බොහෝ දේ desktop app එකේද ක්‍රියා කරයි.',
    },
    {
      title: 'නිර්මාණය කිරීම, save කිරීම සහ නම් කිරීම',
      body: [
        '**File › New › Blank presentation**, නැත්නම් theme එකක් හෝ template එකක් තෝරන්න.',
        '**OneDrive** හෝ SharePoint එකට save කරන්න: AutoSave on වන අතර version history ඔබව ආරක්ෂා කරයි.',
        'මොකක්ද සහ කවදාද යන්න පැහැදිලිව නම් කරන්න: “Presentation1” නොව “Line Performance – Nov 2026”.',
      ],
      table: {
        head: ['වර්ගය', 'භාවිත කරන්නේ'],
        rows: [
          ['.pptx', 'සාමාන්‍ය presentation එක: දිගටම edit කරන්න'],
          ['.pdf', 'යැවීමට, print කිරීමට, upload කිරීමට read-only පිටපතක්'],
          ['.potx', 'අලුත් decks ආරම්භ කරන template එකක්'],
          ['.ppsx', 'කෙලින්ම Slide Show එකෙන් විවෘත වේ'],
        ],
      },
    },
    {
      title: 'Views: හදන්න, සංවිධානය කරන්න, rehearse කරන්න, ඉදිරිපත් කරන්න',
      table: {
        head: ['View', 'එය කුමක් සඳහාද'],
        rows: [
          ['Normal', 'Slides හදන තැන: thumbnails, slide සහ notes'],
          ['Slide Sorter', 'සියලු slides tiles ලෙස. අනුපිළිවෙළ වෙනස් කිරීමට drag කරන්න, කතාවේ හිඩැස් හඳුනා ගන්න'],
          ['Reading View', 'Window එකක deck එක හරහා click කරන්න: පරීක්ෂා කිරීමට හොඳයි'],
          ['Slide Show', 'Audience එකට full screen. නැවැත්වීමට Esc'],
        ],
      },
      tip: 'Outline view සහ Presenter View ඇත්තේ desktop app එකේ පමණයි.',
    },
    {
      title: 'Show එක ආරම්භ කිරීම',
      keys: ['මුල සිට ආරම්භ කරන්න (desktop)', 'මෙම slide එකේ සිට ආරම්භ කරන්න (desktop)', 'Show එක අවසන් කරන්න'],
      body: ['Browser එකේ F5 මගින් page එක reload වේ, එබැවින් show එක **Slide Show** tab එකෙන් ආරම්භ කරන්න.'],
    },
  ],
  tasks: {
    save: {
      title: 'පැහැදිලි නමක් සමඟ OneDrive එකට save කරන්න',
      steps: [
        '**File › Save As** විවෘත කරන්න (නැත්නම් ඉහළ වමේ AutoSave click කරන්න).',
        'File එක `Line Performance – Nov 2026` ලෙස නම් කර **OneDrive** එකට save කරන්න.',
        'Title bar එක පරීක්ෂා කරන්න: නම, “Saved to OneDrive” සහ **AutoSave On**.',
      ],
      hints: ['AutoSave ක්‍රියා කරන්නේ OneDrive හි ඇති file එකකට පමණයි: ඔබ එය මුලින්ම click කළොත් PowerPoint Save As විවෘත කරයි.', 'නමෙන් මොකක්ද (line performance) සහ කවදාද (Nov හෝ 2026) කිව යුතුයි.'],
      success: 'AutoSave on: සෑම වෙනසක්ම save වන අතර version history පැරණි versions තබා ගනී.',
    },
    views: {
      title: 'Slide Sorter සහ Reading View උත්සාහ කරන්න',
      steps: ['**View** tab එක විවෘත කර **Slide Sorter** click කරන්න.', 'ඉන්පසු **Reading View** click කර, slide එකක් දෙකක් හරහා click කරන්න.', 'නැවත **Normal** වෙත යන්න (View › Normal, නැත්නම් status bar එක).'],
      hints: ['View buttons status bar එකේ, පහළ දකුණේද ඇත.', 'Reading View හි පහළින් එයටම ආවේණික buttons ඇත; Esc ආපසු ගෙන යයි.'],
      success: 'කතාව සඳහා Slide Sorter, පරීක්ෂා කිරීමට Reading View, හැදීමට Normal.',
    },
    show: {
      title: 'Slide Show එක මුල සිට ආරම්භ කරන්න',
      steps: ['**Slide Show** tab එක විවෘත කර **From Beginning** click කරන්න.', '**Right arrow** හෝ **Space** මගින් slide එකක් ඉදිරියට යන්න.', 'Show එක අවසන් කිරීමට [[Esc]] ඔබන්න.'],
      hints: ['Browser එකේ F5 page එක reload කරයි: Slide Show tab එක භාවිත කරන්න.', 'Esc මගින් show එක අවසන් කර ඔබ සිටි තැනට ආපසු ගෙන යයි.'],
      success: 'From Beginning slide 1 සිට ආරම්භ වේ; From Current Slide (desktop හි Shift + F5) ඔබ සිටින තැනින් ආරම්භ වේ.',
    },
    notes: {
      title: 'Slide 1 හි speaker notes කියවන්න',
      steps: ['Thumbnails වල slide 1 click කරන්න.', 'Notes pane එක විවෘත කිරීමට status bar එකේ **Notes** (නැත්නම් View › Notes) click කරන්න.', 'Note එක කියවා, ප්‍රශ්නයට පිළිතුරු දෙන්න.'],
      hints: ['Notes pane එක slide එකට යටින් විවෘත වේ.', 'Note එක ඉදිරිපත් කරන්නා සඳහායි: එය Slide Show එකේ කිසිදා නොපෙන්වයි.'],
      success: 'Notes වල ඔබ කියන්නට සැලසුම් කරන දේ තිබේ, එබැවින් slide එක කෙටියෙන් තබා ගත හැක.',
      quiz: [
        {
          q: 'Slide 1 හි notes pane එක විවෘත කරන්න. Note එක ඔබෙන් කුමක් කරන්නට ඉල්ලයිද?',
          options: ['මුලින්ම print කළ slides බෙදා දෙන්න', 'විනාඩි දහයකට සීමා කර ප්‍රශ්න සඳහා කාලය තබන්න', 'Plan for December වලින් ආරම්භ කරන්න'],
          why: 'Note එකේ දැක්වෙන්නේ: L01 සිට L05 දක්වා lines වල නොවැම්බර් output සමාලෝචනය, විනාඩි දහයකට සීමා කර අවසානයේ ප්‍රශ්න සඳහා කාලය තබන්න. Audience එකට notes කිසිදා නොපෙනේ, ඔබට පමණයි.',
        },
      ],
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: file වර්ග',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['PDF එකක් කියවීමටයි; .pptx එකක් edit කිරීමටයි.'],
      success: 'Edit කිරීමට .pptx එක OneDrive හි තබා, කියවීමට පමණක් අවශ්‍ය අයට PDF යවන්න.',
      quiz: [
        {
          q: 'ඔබේ manager ට deck එක කියවා print කිරීමට පමණක් අවශ්‍යයි. ඔබ යවන්නේ කුමන file එකද?',
          options: ['.pptx එක', '.pdf එකක්', '.potx එකක්'],
          why: 'PDF එකක් සෑම device එකකම එක ලෙස පෙනෙන අතර අහම්බෙන් වෙනස් කළ නොහැක. .pptx එක ඔබේ වැඩ කරන file එක ලෙස තබා ගන්න.',
        },
        {
          q: 'අලුත් decks ආරම්භ කරන template එකක් වන්නේ කුමන file වර්ගයද?',
          options: ['.ppsx', '.potx', '.pptx'],
          why: '.potx යනු PowerPoint template එකකි. Company template එකක් ඇත්නම්, ඕනෑම deck එකකට හොඳම ආරම්භය එයයි.',
        },
        {
          q: '.ppsx file එකක් කෙනෙකු විවෘත කළ විට කුමක් සිදු වේද?',
          options: ['කෙලින්ම Slide Show එකෙන් විවෘත වේ', 'Reading view හි read-only ලෙස විවෘත වේ', 'Notes පමණක් විවෘත වේ'],
          why: '.ppsx (PowerPoint Show) එකක් විවෘත වූ විගස ඉදිරිපත් කිරීම ආරම්භ කරයි: reception හි screen එකකට හොඳයි, edit කිරීමට නොවේ.',
        },
      ],
    },
  },
  msgs: PPT_MSGS,
};

export default p1;
