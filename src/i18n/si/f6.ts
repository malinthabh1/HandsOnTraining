import type { ModuleSi } from '../course';
import { FLOW_MSGS } from './flow-msgs';

const f6: ModuleSi = {
  title: 'Share කිරීම සහ හොඳ පුරුදු',
  tagline: 'Owners, නම්, trigger conditions සහ නීති: ඔබ නැති විටත් run වන flows',
  learn: [
    {
      title: 'Owners සහ share කිරීම',
      body: [
        '**Co-owners** ට flow එක edit කර එහි runs බැලිය හැක. තනි පුද්ගලයන් නොව **group** එකක් එක් කරන්න.',
        '**Run only users** ට instant flow එකක button එක එබිය හැක, නමුත් එය වෙනස් කළ නොහැක.',
        'සෑම action එකක්ම run වන්නේ එහි **connection** එකට පිටුපස ඇති account එක ලෙසයි. ඔබේ එකෙන් යවන email එකක් එන්නේ ඔබෙනි.',
        'Team පණිවිඩ ඔබේ එකෙන් නොව **shared mailbox** එකකින් යවන්න.',
      ],
      tip: 'කෙනෙක් සේවයෙන් ඉවත් වූ විට ඔවුන්ගේ account එක disable වන අතර, එයට බැඳුණු flows නතර වේ.',
    },
    {
      title: 'නම් කර පැහැදිලි කරන්න',
      table: {
        head: ['දෙය', 'කරන්න', 'උදාහරණය'],
        rows: [
          ['Flow නම', 'අංශය - එය කරන දේ', 'Gemba - Daily overdue reminder'],
          ['Actions', 'සෑම card එකක්ම නම් කරන්න', 'Get overdue open findings'],
          ['Variables', 'var + අරමුණ', 'varOverdueCount'],
          ['Notes', 'අමාරු steps වල … › Add a note', 'Filter එක internal column names භාවිත කරයි'],
          ['Description', 'අරමුණ, owner, trigger, data', 'Flow එකේ page එකේ එක් ඡේදයක්'],
        ],
      },
      tip: '“Send an email (V2) 3” ඊළඟ කෙනාට කිසිවක් කියන්නේ නැත. “Email owner of overdue finding” සියල්ල කියයි.',
    },
    {
      title: 'Trigger conditions',
      body: [
        'Trigger එකේ **Settings** හි **trigger condition** එකක් මගින්, අවශ්‍ය නැති විට flow එක ආරම්භ වීම වළක්වයි.',
        '`@equals(triggerOutputs()?[\'body/Status\'],\'Closed\')` මගින් flow එක run වන්නේ closed items සඳහා පමණි.',
      ],
      tip: 'Flow එක තුළ ඇති condition එකක් සෑම වරම run එකක් වැය කරයි. Trigger condition එකක් එසේ නොකරයි.',
    },
    {
      title: 'දැනගත යුතු සීමා',
      table: {
        head: ['සීමාව', 'එහි තේරුම'],
        rows: [
          ['දිනකට requests 6,000', 'එක් Microsoft 365 user කෙනෙකුට. සෑම action එකක්ම ගණන් ගැනේ.'],
          ['දින 28', 'Run විස්තර තබා ගන්නා කාලය.'],
          ['දින 30', 'Approvals එනතුරු බලා සිටීමත් ඇතුළුව, run එකකට පැවතිය හැකි දිගම කාලය.'],
          ['භාවිත නොකළ flows', 'Owner ට අනතුරු ඇඟවීමේ email එකකින් පසු off කළ හැක.'],
        ],
      },
    },
    {
      title: 'පාලනය සහ AI',
      body: [
        '**Environment:** team flows හදන්නේ trial එකක නොව, Digital Team කියන තැනයි.',
        '**Data policies:** සමහර connectors අවහිර කර තිබිය හැක. අලුත් එකක් භාවිත කිරීමට පෙර අසන්න.',
        '**Solutions:** වැදගත් flows ගෙන යාමට සහ backup කිරීමට package කරන්න.',
        '**AI:** Microsoft 2026 නොවැම්බර් 30 දින flow designer එකේ Copilot pane එක ඉවත් කළා. පවතින flows දිගටම run වේ. Flow එකක් හදන්න ඔබට උදව් වන්නේ කුමක් වුවත්, එය test කරන්නේත් වගකියන්නේත් ඔබයි.',
      ],
    },
  ],
  tasks: {
    names: {
      title: 'Flow එකටත් එහි cards වලටත් නියම නම් දෙන්න',
      steps: ['**My flow 3** edit කරන්න. ඉහළ ඇති එහි නම click කර එය `Gemba - Daily overdue reminder` ලෙස වෙනස් කරන්න.', 'සෑම action එකක්ම මෙහි කරන දේ කියන ලෙස නම් කරන්න, උදාහරණයක් ලෙස `Get overdue open findings`. Card එකක් click කර, ඉන්පසු pane එකේ ඉහළ ඇති එහි නම click කරන්න.', 'Save කරන්න.'],
      hints: ['Cards තුනකට නමක් අවශ්‍යයි: Get items, Apply to each සහ Send an email (V2).', 'Tokens තමන්ම අලුත් නම් අනුගමනය කරයි.'],
      success: 'දැන් flow එක තමන්ම පැහැදිලි කරයි, එහි run history එකත් එසේමයි.',
    },
    explain: {
      title: 'Note එකක් සහ description එකක් එක් කරන්න',
      steps: ['Findings ලබා ගන්නා card එක select කර, ඉන්පසු **…** › **Add a note**. එය filter කරන්නේ ඇයිද කියා ලියන්න. Save කරන්න.', 'Flow එකේ page එකට ආපසු යන්න. **Description** හි එහි අරමුණ, එය බලා ගන්නේ කවුද, එය run වන්නේ කවදාද සහ එය භාවිත කරන list එක ලියන්න.'],
      hints: ['Designer එකේ ඉහළ වම් පැත්තේ back ඊතලය flow එකේ page එක විවෘත කරයි.', 'වාක්‍ය එකක් දෙකක් ප්‍රමාණවත්.'],
      success: 'මාස හයකින් ඔබට තේරුම් ගත හැකි flow එකක් යනු ඔබට නිවැරදි කළ හැකි flow එකකි.',
    },
    owners: {
      title: 'Co-owners එක් කරන්න',
      steps: ['Flow එකේ page එකේ **Owners** යටතේ **Add an owner** click කරන්න.', '**Digital Team** group එක එක් කරන්න.'],
      hints: ['Groups list එකේ ඉහළින් ඇත.'],
      success: 'ඔබ නැති විට Digital Team හි ඕනෑම කෙනෙකුට එය නිවැරදි කළ හැක.',
    },
    mailbox: {
      title: 'Team එකේ mailbox එකෙන් යවන්න',
      steps: ['Reminders එන්නේ ඔබේම ලිපිනයෙනි. Loop එක තුළ, එම **To**, **Subject** සහ **Body** සමඟම, `gemba@contoso.com` වෙතින් **Send an email from a shared mailbox (V2)** එකක් එක් කරන්න.', 'පරණ email card එක මකන්න. අලුත් එකට පැහැදිලි නමක් දී save කරන්න.'],
      hints: ['OwnerEmail, Title සහ DueDate ඇත්තේ findings ලබා ගන්නා card එක යටතේය.', 'Body එකටත් text අවශ්‍යයි, Please close this finding වැනි, සහ DueDate token එක.'],
      success: 'පිළිතුරු team එකට යයි, ඔබ මාරු වූ විට කිසිවක් වෙනස් නොවේ.',
    },
    runonly: {
      title: 'අන් අයට button එක ඔබන්න ඉඩ දෙන්න',
      steps: ['Instant flow එකක් වන **Gemba - Call for safety help** හි page එක විවෘත කරන්න.', '**Run only users** යටතේ **Line supervisors** group එක එක් කරන්න.'],
      hints: ['Run only users දිස්වන්නේ instant flows සඳහා පමණි.', 'ඔවුන් owners ලෙස එක් නොකරන්න: ඔවුන්ට අවශ්‍ය button එක මිස design එක නොවේ.'],
      success: 'Supervisors ට එය run කළ හැක. එය වෙනස් කළ හැක්කේ owners ට පමණි.',
    },
    when: {
      title: 'වැදගත් විට පමණක් run කරන්න',
      steps: [
        '**Gemba - Thank the team when closed** finding එකක සෑම වෙනසකදීම run වේ. එය edit කර trigger එක select කරන්න.',
        '**Settings** › **Trigger conditions** හි `@equals(triggerOutputs()?[\'body/Status\'],\'Closed\')` ඇතුළත් කරන්න.',
        'Save කරන්න. ඉන්පසු එය run වන්නේ කවදාද කියා බැලීමට SharePoint හි finding එකක status එක වෙනස් කරන්න.',
      ],
      hints: ['Settings යනු pane එකේ දෙවන tab එකයි.', 'සෘජු single quotes, සහ මුලින් @.'],
      success: 'අඩු runs, අඩු requests, අවසන් නොකළ වැඩ වලට ස්තුති කිරීම් නැත.',
    },
    solution: {
      title: 'Reminder එක solution එකක දමන්න',
      steps: ['වම් පැත්තේ **Solutions** විවෘත කරන්න.', '**Add existing cloud flow** click කර, daily overdue reminder එක එක් කරන්න.'],
      hints: ['වම් පැත්තේ menu එක බැලීමට back ඊතලයෙන් designer එකෙන් පිටවන්න.'],
      success: 'දැන් එය connections සමඟම වෙනත් environment එකකට ගෙන යාමට සහ backup කිරීමට හැක.',
    },
    rules: {
      title: 'ඉක්මන් පරීක්ෂාව: සීමා සහ නීති',
      steps: ['ප්‍රශ්න හතරට පිළිතුරු දෙන්න.'],
      hints: ['සීමා සහ පාලනය යනු අවසාන සටහන් දෙකයි.'],
      success: 'වැදගත් flow එකක් වෙනත් ඕනෑම පද්ධතියක් මෙන් සලකන්න: දන්නා owners, එකඟ වූ තැනක්, ලියා තැබූ විස්තර.',
      quiz: [
        { q: 'Microsoft 365 licence එකක දිනකට requests 6,000 ට ගණන් ගැනෙන්නේ කුමක්ද?', options: ['ඔබ සතු සෑම flow එකක්ම', 'Loops ඇතුළුව, run වන සෑම action එකක්ම', 'Fail වූ runs පමණක්'], why: 'සෑම action එකක්ම ගණන් ගැනෙන අතර, loop එකක් ඒවා වැඩි කරයි. කල් ඇතිව filter කර, විශාල loops වළකින්න.' },
        { q: 'පරණ tutorial එකක් flow designer එකේ Copilot pane එක විවෘත කරන්න කියයි. ඔබට එය සොයාගත නොහැක. ඇයි?', options: ['Microsoft එය 2026 නොවැම්බර් 30 දින ඉවත් කළා', 'ඔබට Premium licence එකක් අවශ්‍යයි', 'එය වැඩ කරන්නේ mobile app එකේ පමණි'], why: 'එයින් හැදූ flows දිගටම run වේ, නමුත් pane එක නැත. ඔබ හදන්නේත් edit කරන්නේත් designer එකේමය.' },
        { q: 'සති පහකට පසුත් approval එකක් බලා සිටියි. Run එකට කුමක් වුණාද?', options: ['එය සදහටම බලා සිටියි', 'එය ස්වයංක්‍රීයව අනුමත වුණා', 'එය time out වුණා: run එකක් පවතින්නේ දින 30 ක් දක්වාය'], why: 'බලා සිටීමත් ඇතුළුව run එකකට දින 30 ක් දක්වා පැවතිය හැක. ඊට පෙර reminder එකක් යවන්න.' },
        { q: 'මෙහි කිසිවෙකු මීට පෙර භාවිත නොකළ connector එකක් ඔබට භාවිත කරන්න අවශ්‍යයි. මුලින්ම කුමක්ද?', options: ['ඔබේම trial environment එකක එයින් හැදීම', 'Digital Team ගෙන් ඇසීම: data policy එකක් එය අවහිර කළ හැක, එය premium විය හැක', 'එය ඇති සගයෙකු සමඟ ඔබේ password එක බෙදා ගැනීම'], why: 'එකට වැඩ කළ හැකි connectors මොනවාද කියා data policies තීරණය කරයි. එකක් මත හදන්න පෙර අසන්න.' },
      ],
    },
  },
  msgs: FLOW_MSGS,
};

export default f6;
