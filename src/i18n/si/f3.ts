import type { ModuleSi } from '../course';
import { FLOW_MSGS } from './flow-msgs';

const f3: ModuleSi = {
  title: 'Logic',
  tagline: 'Conditions, loops, variables සහ expressions',
  learn: [
    {
      title: 'Conditions: මෙය නම්, එවිට මෙය',
      body: [
        '**Condition** (Control යටතේ) එක් කරන්න. එහි අගයක්, operator එකක් සහ සැසඳිය යුතු අගයක් ඇත: **Severity**, is greater than or equal to, `4`.',
        'එය සත්‍ය වන විට **True** පැත්තේ steps run වේ. සත්‍ය නොවන විට **False** පැත්තේ steps run වේ. Condition එකට පහළින් ඇති steps දෙආකාරයෙන්ම run වේ.',
        'කරුණු එකකට වඩා පරීක්ෂා කිරීමට **AND** හෝ **OR** සමඟ rows එක් කරන්න.',
      ],
      tip: 'එක් field එකක අගයන් කිහිපයක් (එක් එක් Area වැනි) වෙනස් ආකාරයට සැලකීමට, conditions තුළ conditions වෙනුවට Switch එකක් භාවිත කරන්න.',
    },
    {
      title: 'Apply to each: සෑම item එකකටම නැවත කරන්න',
      body: [
        '**Get items** මගින් list එකක් ලැබේ. **Apply to each** එහි ඇති සෑම item එකකටම වරක් බැගින් තම steps නැවත කරයි.',
        'Title වැනි, Get items හි field එකක් තෝරන්න, එවිට Power Automate ඔබ වෙනුවෙන් loop එක එක් කරයි.',
        'Loop එකට අවශ්‍ය දේ පමණක් ලැබෙන ලෙස Get items හි filter කරන්න. Top Count වැඩි නොකළහොත් එයින් ලැබෙන්නේ **rows 100** පමණි.',
      ],
      tip: 'එක් කෙනෙකුට reminders විස්සක් යැවූ විට ඒවා නොසලකා හරියි. බොහෝ විට item එකකට email එකක් බැගින් යැවීමට වඩා එක් සාරාංශ email එකක් හොඳයි.',
    },
    {
      title: 'Variables සහ Compose',
      table: {
        head: ['Action', 'කරන දේ', 'උදාහරණය'],
        rows: [
          ['Initialize variable', 'එය හදයි, ඉහළම මට්ටමේ පමණි', 'varCount, Integer, 0'],
          ['Increment variable', 'අංකයක් එකතු කරයි', 'සෑම overdue finding එකකටම +1'],
          ['Append to string variable', 'අගට text එක් කරයි', 'Finding එකකට පේළියක් බැගින්'],
          ['Set variable', 'අගය ප්‍රතිස්ථාපනය කරයි', 'varStatus = Escalated'],
          ['Compose', 'ගණනය කළ එක් අගයක් රඳවයි', 'Format කළ දිනයක්'],
        ],
      },
      tip: 'අගයක් පරීක්ෂා කිරීමට ඉක්මන්ම ක්‍රමය Compose ය: flow එක run කර එහි output එක කියවන්න.',
    },
    {
      title: 'Expressions',
      body: [
        'Expressions යනු Excel හි වැනි කුඩා formulas ය. Field එකක click කර, ඉන්පසු **fx**.',
        '`formatDateTime(triggerOutputs()?[\'body/DueDate\'], \'dd MMM yyyy\')` මගින් 10 Dec 2026 ලැබේ.',
        '`addDays(utcNow(), 7, \'yyyy-MM-dd\')` මගින් දැන් සිට සතියකට පසු දිනය ලැබේ.',
        '`if(greaterOrEquals(triggerOutputs()?[\'body/Severity\'], 4), \'Urgent\', \'Normal\')` වචනයක් තෝරයි.',
        '`coalesce(triggerOutputs()?[\'body/OwnerEmail\'], \'gemba@contoso.com\')` හිස් නොවන පළමු අගය භාවිත කරයි.',
      ],
      tip: '`utcNow()` යනු UTC ය, ශ්‍රී ලංකාවට වඩා පැය පහහමාරක් පිටුපසින්. දේශීය වේලාව සඳහා: `convertTimeZone(utcNow(), \'UTC\', \'Sri Lanka Standard Time\', \'HH:mm\')`.',
    },
  ],
  tasks: {
    condition: {
      title: 'Severity එක පරීක්ෂා කරන්න',
      steps: ['**Edit** මගින් **Gemba - New finding alert** විවෘත කරන්න.', '**Email the owner** යටින් **Condition** එකක් එක් කරන්න.', 'එය **Severity**, **is greater than or equal to**, `4` ලෙස සකසන්න.'],
      hints: ['Add an action හි condition කියා සොයන්න. එය Control යටතේ ඇත.', 'පළමු box එකේ Severity token එකක් ලෙස insert කර, අවසාන box එකේ 4 type කරන්න.'],
      success: 'මාර්ග දෙකක්. තවම දෙකම හිස් නිසා කිසිවක් වෙනස් නොවේ.',
    },
    urgent: {
      title: 'හදිසි findings Teams හි post කරන්න',
      steps: ['**True** පැත්තේ **Post message in a chat or channel** එක් කරන්න: Flow bot, Channel, **Gemba Walk**, **Gemba findings**.', 'Message එක `URGENT: ` ලෙස පටන් ගෙන **Title** token එක insert කරන්න.', '**False** පැත්ත හිස්ව තබන්න. ඉහළ email එක තවමත් සෑම owner කෙනෙකුටම යයි. Save කරන්න.'],
      hints: ['True ලෙස සලකුණු කළ කොටුව තුළ ඇති + click කරන්න.', 'Card එකක් වැරදි පැත්තට ඇදගෙන ගියාද? එය වෙනත් + එකකට ඇදගෙන යන්න.'],
      success: 'Channel එකට ලැබෙන්නේ හදිසි දේ පමණි, ඒ නිසා මිනිසුන් එය දිගටම කියවයි.',
    },
    dates: {
      title: 'දිනය කියවිය හැකි ලෙස පෙන්වන්න',
      steps: ['**Email the owner** හි **Body** එකේ due date එක 2026-12-05 ලෙස පෙන්වයි.', '**DueDate** token එක මකන්න. ඒ වෙනුවට **fx** click කර `formatDateTime(triggerOutputs()?[\'body/DueDate\'], \'dd MMM yyyy\')` එක් කරන්න.', 'Save කරන්න.'],
      hints: ['Expression box එකේ, DueDate type කරනවා වෙනුවට වරහන් තුළ insert කිරීමට Dynamic content විවෘත කරන්න.', 'Capital MMM යනු මාසයයි. Simple mm යනු මිනිත්තු ය.'],
      success: 'Owners දැන් කියවන්නේ 05 Dec 2026 ය. දම් පාට token එක expression එකකි; වෙනස් කිරීමට එය click කරන්න.',
    },
    fallback: {
      title: 'Owner කෙනෙක් නැති අවස්ථාව හසුරුවන්න',
      steps: ['සමහර findings වලට owner කෙනෙක් නැත, එවිට email එක fail වේ.', '**Email the owner** හි **To** තුළ ඇති දේ වෙනුවට `coalesce(triggerOutputs()?[\'body/OwnerEmail\'], \'gemba@contoso.com\')` expression එක දමන්න.', 'Save කරන්න.'],
      hints: ['OwnerEmail token එක expression එකක් ලෙස edit කිරීමට එය click කරන්න, නැත්නම් එය මකා fx භාවිත කරන්න.', 'coalesce මගින් හිස් නොවන පළමු අගය ලැබේ.'],
      success: 'Owner කෙනෙක් නැද්ද? Team එකේ mailbox එකට එය ලැබේ, කිසිවක් නැති නොවේ.',
    },
    filter: {
      title: 'Get items හි filter කරන්න',
      steps: ['**Gemba - Daily open findings** විවෘත කරන්න. එය සෑම දිනකම 7:00 ට items ලබා ගනී, නමුත් filter එකක් නැත.', '**Get items** හි advanced parameters පෙන්වා **Filter Query** එක `Status eq \'Open\'` ලෙස සකසන්න.'],
      hints: ['Advanced parameters යටතේ Show all click කරන්න.', 'eq යනු සමාන යන්නයි. Text යන්නේ සෘජු single quotes තුළය.'],
      success: 'මුල් පරණ ඒවා 100 වෙනුවට open findings අටක්. Loop එක තුළ condition එකකට වඩා මෙහි filter කිරීම හොඳයි.',
    },
    collect: {
      title: 'Finding එකකට පේළියක් බැගින් එකතු කරන්න',
      steps: [
        '**Get items** ට ඉහළින් **Initialize variable** එක් කරන්න: නම `varLines`, වර්ගය **String**, අගයක් නැත.',
        '**Get items** ට පහළින් **Append to string variable** එක් කරන්න. **varLines** තෝරා, **Value** හි Get items වෙතින් **Title** insert කර, ඉන්පසු අලුත් පේළියකට [[Enter]] ඔබන්න.',
      ],
      hints: ['පළමු එකට Recurrence සහ Get items අතර ඇති + භාවිත කරන්න.', 'ඔබ Title තෝරන විට, step එක තමන්ම Apply to each එකක් තුළට යයි. එය නිවැරදියි.'],
      success: 'Loop එක finding එකකට වරක් බැගින් run වන අතර, සෑම වටයකම පේළියක් එක් වේ.',
    },
    summary: {
      title: 'එක් සාරාංශ email එකක් යවන්න',
      steps: ['**Apply to each** කොටුවට පහළින්, එය තුළ නොව, `gemba@contoso.com` වෙත **Send an email (V2)** එකක් එක් කරන්න.', 'එයට subject එකක් දී, body එකේ **varLines** variable එක insert කරන්න.', 'Save කර, ඉන්පසු **Test** › **Manually**.'],
      hints: ['Canvas එකේ අවසානම + භාවිත කරන්න.', 'Variables ඇත්තේ dynamic content list එකේ ඉහළින්ය.'],
      success: 'Emails අටක් නොව, පේළි අටක් සහිත එක් email එකක්.',
    },
    logic: {
      title: 'ඉක්මන් පරීක්ෂාව: logic',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['දෙවන එකට expressions ගැන සටහන් නැවත කියවන්න.'],
      success: 'කල් ඇතිව filter කරන්න, අවශ්‍ය තැන පමණක් loop කරන්න, Compose මගින් අගයන් පරීක්ෂා කරන්න.',
      quiz: [
        { q: 'Expression එකකින් ලැබෙන්නේ කුමක්ද කියා ඔබට බලන්න අවශ්‍යයි. ඉක්මන්ම ක්‍රමය කුමක්ද?', options: ['සෑම වරම ඔබටම email එකක් යැවීම', 'එය Compose එකක දමා, flow එක run කර, එහි output එක කියවීම', 'List එකේ owner ගෙන් ඇසීම'], why: 'Compose ගණනය කළ එක් අගයක් රඳවන අතර run එක එය පෙන්වයි. වැඩේ ඉවර වූ විට එය මකන්න.' },
        { q: 'ශ්‍රී ලංකාවේ මාර්තු 5 වන දින 03:00 ය. `utcNow()` දෙන්නේ කුමන දිනයද?', options: ['මාර්තු 4', 'මාර්තු 5', 'මාර්තු 6'], why: 'utcNow() යනු UTC ය, ශ්‍රී ලංකාවට වඩා පැය පහහමාරක් පිටුපසින්: මාර්තු 4, 21:30. දේශීය වේලාවන් සඳහා convertTimeZone භාවිත කරන්න.' },
        { q: 'Get items හි filter එකක් නැත, list එකේ items 5,000 ක් ඇත. Loop එකට ලැබෙන්නේ කුමක්ද?', options: ['5,000 ම', 'අලුත්ම 100', 'මුල් 100'], why: 'Top Count වැඩි නොකළහොත් Get items මගින් ලැබෙන්නේ rows 100 කි. ඔබට අවශ්‍ය rows ලැබෙන ලෙස එහි filter කරන්න.' },
      ],
    },
  },
  msgs: FLOW_MSGS,
};

export default f3;
