import type { ModuleSi } from '../course';
import { PA_MSGS } from './pa-msgs';

const c6: ModuleSi = {
  title: 'හොඳ පිළිවෙත්',
  tagline: 'නම් කිරීම, performance සහ governance: අන් අයට run කළ හැකි app එකක්',
  learn: [
    {
      title: 'සියල්ල නම් කරන්න',
      table: {
        head: ['Prefix', 'කුමකටද', 'උදාහරණය'],
        rows: [
          ['scr', 'Screen', 'scrBrowse'],
          ['gal', 'Gallery', 'galFindings'],
          ['frm', 'Form', 'frmFinding'],
          ['btn', 'Button', 'btnSave'],
          ['txt', 'Text input', 'txtSearch'],
          ['drp', 'Drop down', 'drpStatus'],
          ['lbl', 'Label', 'lblCount'],
          ['var / loc / col', 'Global variable / context variable / collection', 'varUser, locHelp, colAreas'],
        ],
      },
      tip: 'Tree view එකේ නම වෙනස් කළ විට, එම නම භාවිත කරන සෑම formula එකක්ම update වේ.',
    },
    {
      title: 'Performance',
      body: [
        '**අඩුවෙන් load කරන්න.** Screen එකකට අවශ්‍ය rows පමණක් ආපසු ගෙන ඒමට delegate කළ හැකි filters වලට ඉඩ දෙන්න. මුළු list එකම collection එකකට පිටපත් කරන්න එපා.',
        '**සැහැල්ලු OnStart එකක්.** එහි ඇති සෑම තත්පරයක්ම මිනිසුන් බලා සිටින තත්පරයකි. සෑම තැනම අවශ්‍ය අගයන් සඳහා App.Formulas භාවිත කරන්න.',
        'Screen එකකට **controls අඩුවෙන්**, **කුඩා images**, සහ gallery rows තුළ LookUp නැතිව (එය row එකකට එක් වරක් run වේ).',
        '**Monitor** මගින් data වෙත කරන එක් එක් call එක සහ එයට ගත වූ කාලය පෙන්වයි.',
      ],
    },
    {
      title: 'Governance',
      body: [
        'නිවැරදි **environment** එකේ හදන්න (team apps සඳහා ඔබේ පුද්ගලික default එක නොවේ). ඔබේ සමාගමේ **data policies** අනුගමනය කරන්න.',
        'අවම වශයෙන් එක් **co-owner** කෙනෙකු, සහ **group** එකක් සමඟ share කරන්න. ඡේදයක **description** එකක් ලියන්න: එය කරන දේ, එහි හිමිකරු, එය භාවිත කරන data.',
        '**Copilot** හට screens සහ formulas draft කළ හැකි නමුත් වගකීම ඔබේය: publish කිරීමට පෙර සියල්ල කියවා, test කර, තේරුම් ගන්න.',
      ],
    },
  ],
  tasks: {
    names: {
      title: 'Screens සහ controls නම් කරන්න',
      steps: ['Tree view එකේ **Screen1**, **Screen2** සහ **Screen3**, `scrBrowse`, `scrDetail` සහ `scrEdit` ලෙස නම් කරන්න.', 'Gallery එක, forms, buttons, text input, drop-down සහ **Label1** / **Label7** prefixes සමඟ නම් කරන්න: `galFindings`, `frmFinding`, `frmDetail`, `btnNew`, `btnSave`, `txtSearch`, `drpStatus`, `lblHeader`, `lblCount`…'],
      hints: ['නම වෙනස් කිරීමට tree view එකේ නමක් double-click කරන්න.', 'Tree view එකේ control එකක් සොයා ගැනීමට canvas එකේ එය select කරන්න.'],
      success: 'දැන් ඕනෑම කෙනෙකුට formulas කියවිය හැක, මාස හයකින් ඔබටද ඇතුළුව.',
    },
    load: {
      title: 'මුළු list එකම පිටපත් කිරීම නවත්වන්න',
      steps: ['Tree view එකේ **App** select කර **OnStart** හි ඇති `ClearCollect(colAll, GembaFindings)` මකන්න.', 'Gallery එකේ **Items** හි `colAll` වෙනුවට `GembaFindings` භාවිත කරන්න.'],
      hints: ['SharePoint වෙතින් ClearCollect පිටපත් කරන්නේ මුල් items 500 පමණි.', 'App checker ද ඒ සඳහා warning එකක් පෙන්වයි.'],
      success: 'App එක වේගයෙන් විවෘත වේ, සෑම finding එකක්ම දකී, සහ සැමවිටම යාවත්කාලීනව පවතී.',
    },
    describe: {
      title: 'App එක විස්තර කරන්න',
      steps: ['**Settings** විවෘත කරන්න.', '**Description** හි app එක කරන දේ, එහි හිමිකරු සහ එය භාවිත කරන list එක කියන්න, උදාහරණයක් ලෙස: `Log Gemba walk findings and track them until closed. Owner: Production. Data: GembaFindings list on the Gemba Walk site.`'],
      hints: ['වාක්‍ය එකක් හෝ දෙකක් ප්‍රමාණවත්.'],
      success: 'App එක කුමකටද සහ අසන්න ඕනේ කාගෙන්ද කියා admins සහ අනාගත makers දනී.',
    },
    share: {
      title: 'Group එකක් සහ co-owner කෙනෙකු සමඟ share කරන්න',
      steps: ['**Share** click කරන්න. Email invitation එකක් සමඟ **Line supervisors** User ලෙසත් **Kasun Perera** **Co-owner** ලෙසත් එක් කරන්න.', '**Nimali Silva** සහ **Ruwan Jayasinghe** සමඟ share කිරීම නවත්වන්න: ඔවුන් group එකේ සිටී.'],
      hints: ['Stop sharing ඇත්තේ Share dialog එකේ පහළින් ඇති Shared with list එකේය.'],
      success: 'Group sharing සහ හිමිකරුවන් දෙදෙනෙක්: එක් පුද්ගලයෙකුට පමණක් නිවැරදි කළ හැකි app එකක් නැත.',
    },
    publish: {
      title: 'පිළිවෙළ කළ version එක save කර publish කරන්න',
      steps: ['[[Ctrl + S]] ඔබා, ඉන්පසු **Publish › Publish** › **Publish this version**.'],
      hints: ['මුලින්ම App checker හිස් විය යුතුයි.'],
      success: 'පිළිවෙළ කළ, වේගවත් version එක live වේ.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: හොඳ පිළිවෙත්',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['කෙටි prefixes, සැහැල්ලු loading, නම් කළ හිමිකරුවෙක්.'],
      success: 'කණ්ඩායමට විශ්වාස කළ හැකි සහ දිගටම run කළ හැකි app එකක්.',
      quiz: [
        {
          q: 'Findings gallery එක සඳහා naming convention එක අනුගමනය කරන නම කුමක්ද?',
          options: ['Gallery1_3', 'galFindings', 'Findings Gallery'],
          why: 'Control type එක සඳහා කෙටි prefix එකක් (gal), ඉන්පසු එය පෙන්වන දේ. හිස් තැන් නැති නිසා formulas වල භාවිතයට පහසුයි.',
        },
        {
          q: 'App එක විවෘත වීමට ප්‍රමාදයි. වැඩිපුරම උදව් වන්නේ කුමක්ද?',
          options: ['සියල්ල මුලින්ම load කරන විශාල OnStart එකක්', 'අඩුවෙන් load කිරීම: සැහැල්ලු OnStart, delegate කළ හැකි filters, controls අඩුවෙන්, කුඩා images', 'තවත් screens'],
          why: 'Screen එකකට අවශ්‍ය දේ පමණක්, අවශ්‍ය වූ විට load කරන්න. ප්‍රමාද වන්නේ කුමක්දැයි බැලීමට Monitor භාවිත කරන්න.',
        },
        {
          q: 'Copilot ඔබ වෙනුවෙන් formula එකක් ලිව්වා. එයට වගකිව යුත්තේ කවුද?',
          options: ['Copilot', 'Microsoft', 'ඔබ: publish කිරීමට පෙර එය පරීක්ෂා කර, test කර, තේරුම් ගන්න'],
          why: 'Copilot ඔබට වේගයෙන් පටන් ගැනීමට උදව් කරයි, නමුත් app එකේ සහ එහි ඇති සියල්ලේ හිමිකරු maker ය.',
        },
      ],
    },
  },
  msgs: PA_MSGS,
};

export default c6;
