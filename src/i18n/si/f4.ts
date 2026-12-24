import type { ModuleSi } from '../course';
import { FLOW_MSGS } from './flow-msgs';

const f4: ModuleSi = {
  title: 'පොදු රටා',
  tagline: 'Approvals, reminders, Forms, attachments සහ Power Apps වෙතින් flows',
  learn: [
    {
      title: 'Approvals',
      body: [
        '**Start and wait for an approval** ඉල්ලීමක් යවා, කෙනෙක් පිළිතුරු දෙන තුරු flow එක නවතා තබයි.',
        '**First to respond**: එක් පිළිතුරක් තීරණය කරයි. **Everyone must approve**: සියල්ලන්ම එකඟ විය යුතුයි.',
        'ඉන්පසු **Condition** එකක් එක් කරන්න: **Outcome** is equal to `Approve`. අනුමත කරන්නාගේ සටහන **Response summary** හි සහ comments හි ඇත.',
        'අනුමත කරන්නන් email එකෙන්, Teams හි Approvals app එකෙන් හෝ ඔවුන්ගේ phone එකෙන් පිළිතුරු දෙයි.',
      ],
      tip: 'Outcome එක Approve යන වචනයයි, Approved නොවේ. වැරදි වචනය පරීක්ෂා කරන condition එකක් සැමවිටම false ය.',
    },
    {
      title: 'Scheduled reminders',
      body: ['පියවර තුනක්: **Recurrence**, filter එකක් සහිත **Get items**, සහ **Apply to each** තුළ email එකක්.', 'Filter එක OData query එකකි: `Status eq \'Open\' and DueDate lt \'@{utcNow()}\'`.'],
      table: {
        head: ['Operator', 'තේරුම'],
        rows: [
          ['eq, ne', 'සමාන, සමාන නොවන'],
          ['gt, ge', 'වඩා විශාල, විශාල හෝ සමාන'],
          ['lt, le', 'වඩා කුඩා, කුඩා හෝ සමාන'],
          ['and, or', 'දෙකම, එකක් හෝ'],
        ],
      },
      tip: 'හිස් තැන් නැති, column එකේ internal name එක භාවිත කරන්න. Text සහ දින single quotes තුළ යයි; අංක එසේ නොවේ.',
    },
    {
      title: 'Forms සිට list එකකට',
      body: ['**When a new response is submitted** දෙන්නේ Response Id එකක් පමණි.', '**Get response details**, එම form එකම සහ එම Response Id එක සමඟ, පිළිතුරු ලබා ගනී.', '**Create item** එක් එක් පිළිතුර එහි column එකේ දමයි.'],
    },
    {
      title: 'Email attachments SharePoint වෙත',
      body: [
        '**When a new email arrives (V3)** හි advanced parameters පෙන්වන්න. **From** එක supplier ලෙස ද, **Only with Attachments** සහ **Include Attachments** එක **Yes** ලෙස ද සකසන්න.',
        '**Attachments Name** සහ **Attachments Content** සමඟ **Create file**. Loop එක ඔබ වෙනුවෙන් එක් වේ.',
      ],
      tip: 'Include Attachments නැතිව files ලැබෙන්නේ හිස්වය.',
    },
    {
      title: 'Power Apps වෙතින් flows',
      body: [
        '**When Power Apps calls a flow (V2)** සමඟ පටන් ගෙන, finding එකේ ID එක Number එකක් ලෙස වැනි input එකක් එක් කරන්න.',
        'ප්‍රතිඵලයක් ආපසු යැවීමට **Respond to a Power App or flow** සමඟ අවසන් කරන්න.',
        'App එකේ, Power Automate pane එකෙන් flow එක එක් කර, ඉන්පසු එය call කරන්න: `\'Gemba-Escalate\'.Run(galFindings.Selected.ID)`.',
      ],
      tip: 'App එකේ output නම් simple අකුරෙන් ඇත: Result, `varResult.result` බවට පත් වේ.',
    },
  ],
  tasks: {
    approval: {
      title: 'අනුමැතිය ඉල්ලන්න',
      steps: ['**Stores - Spare part approval** edit කරන්න. එය ආරම්භ වන්නේ **SparePartRequests** හි අලුත් item එකකිනි.', '**Start and wait for an approval** එක් කරන්න, වර්ගය **Approve/Reject - First to respond**.', 'Approval එකේ **Title** හි **Title** token එක දමා, එය `kasun.perera@contoso.com` වෙත assign කරන්න.'],
      hints: ['Add an action හි approval කියා සොයන්න.', 'Part සහ Qty සඳහා Details හොඳ තැනකි, එවිට අනුමත කරන්නාට list එක විවෘත නොකරම තීරණය කළ හැක.'],
      success: 'Flow එක මෙහි නැවතී දින 30 ක් දක්වා Kasun එනතුරු බලා සිටියි.',
    },
    outcome: {
      title: 'Outcome එක අනුව ක්‍රියා කරන්න',
      steps: [
        'Approval එකට පහළින් **Condition** එකක් එක් කරන්න: **Outcome**, **is equal to**, `Approve`.',
        '**True** පැත්තේ, **SparePartRequests** සඳහා **Update item** එක් කරන්න: **Id** යනු trigger එකේ **ID** ය, **Status** යනු `Approved` ය.',
        '**False** පැත්තේ, **Status** `Rejected` සමඟ එයම කරන්න. ඉන්පසු body එකේ **Response summary** සහිතව **RequesterEmail** වෙත **Send an email (V2)** එකක් එක් කරන්න. Save කරන්න.',
      ],
      hints: ['පළමු Update item එක copy කර (… › Copy action), ඉන්පසු False පැත්තේ + click කර එය paste කරන්න.', 'Approval එකෙන් ලැබෙන Response summary හි අනුමත කරන්නාගේ comments ඇත.'],
      success: 'අනුමත කළ ඉල්ලීම් තමන්ම ඉදිරියට යයි. ප්‍රතික්ෂේප කළ ඒවා හේතුව සමඟ ආපසු එයි.',
    },
    answer: {
      title: 'Approval එක උත්සාහ කරන්න',
      steps: ['**SharePoint** tab එකේ, **SparePartRequests** වෙත අලුත් item එකක් එක් කරන්න.', '**Teams** tab එක, ඉන්පසු **Approvals** විවෘත කරන්න. Comment එකක් දමා **Reject** click කරන්න.', 'SharePoint හි item එකේ **Status** එකත්, Outlook හි email එකත් බලන්න.'],
      hints: ['මුලින්ම SharePoint හි වම් පැත්තේ SparePartRequests තෝරන්න.', 'මේ පුහුණුවේදී ඔබ පිළිතුරු දෙන්නේ Kasun ලෙසයි. සැබෑ ජීවිතයේදී ඔවුන්ට දැනුම්දීමක් ලැබේ.'],
      success: 'Run එක approval එකේදී බලා සිට, පිළිතුරත් සමඟ ඉදිරියට ගියා.',
    },
    reminder: {
      title: 'Overdue findings ගැන owners ට මතක් කරන්න',
      steps: [
        '**Gemba - Overdue reminder** edit කරන්න. එය තමන්ට ලැබෙන සෑම item එකකම owner ට email කරයි, එය ඕනෑවට වඩා වැඩියි.',
        '**Recurrence** හි time zone එක **(UTC+05:30) Sri Jayawardenepura** ලෙස ද, පැය `7` ලෙස ද සකසන්න.',
        '**Get items** හි **Filter Query** එක `Status eq \'Open\' and DueDate lt \'@{utcNow()}\'` ලෙස සකසන්න. Save කරන්න.',
      ],
      hints: ['@{utcNow()} ද ඇතුළුව filter එක ලියා ඇති ආකාරයටම type කළ හැක. එය token එකක් බවට පත් වේ.', 'lt යනු කුඩා යන්නයි: due date එක දැනට පෙරය.'],
      success: 'Owners හතර දෙනෙකුට reminder එකක් ලැබේ, වෙන කිසිවෙකුට නොලැබේ.',
    },
    forms: {
      title: 'Form පිළිතුරු list එකකට save කරන්න',
      steps: [
        '`5S audit - Save to list` නමින් **Automated cloud flow** එකක්, **5S audit** form එක සඳහා **When a new response is submitted** trigger එක සමඟ හදන්න.',
        '**Get response details** එක් කරන්න: එම form එකම, සහ trigger එකෙන් **Response Id**.',
        '**Audits5S** හි **Create item** එක් කරන්න. Title හි සහ Area හි **Area** ද, Score හි **Score** ද, Comments හි **Comments** ද දමන්න. Save කරන්න.',
      ],
      hints: ['පිළිතුරු dynamic content ලෙස දිස්වන්නේ Get response details ට පසුව පමණි.', 'මුලින්ම list එක තෝරන්න. එහි columns පහළින් දිස්වේ.'],
      success: 'බැලීමට Forms tab එකේ form එක submit කරන්න: නැවත type කිරීමකින් තොරව පිළිතුරු list එකට යයි.',
    },
    attachments: {
      title: 'Supplier attachments save කරන්න',
      steps: [
        '`Supplier - Save attachments` නමින් **Automated cloud flow** එකක්, **When a new email arrives (V3)** trigger එක සමඟ හදන්න.',
        'එහි advanced parameters යටතේ, **From** එක `accounts@lankathreads.example` ලෙස ද, **Only with Attachments** සහ **Include Attachments** එක **Yes** ලෙස ද සකසන්න.',
        '**Create file** එක් කරන්න: site **Gemba Walk**, folder `/Supplier docs`, **Attachments Name** සහ **Attachments Content**. Save කරන්න.',
      ],
      hints: ['ඔබ Attachments Name තෝරන විට Create file, Apply to each එකක් තුළට යයි.', 'එය Outlook tab එකේ test කරන්න: supplier ගේ email එක receive කර, ඉන්පසු SharePoint › Documents හි බලන්න.'],
      success: 'සෑම invoice එකක්ම තමන්ම file වේ, අනෙක් අයගේ පත්‍රිකා එසේ නොවේ.',
    },
    escalate: {
      title: 'Power Apps වෙතින් flow එකක් call කරන්න',
      steps: [
        '`Gemba-Escalate` නමින් **Instant cloud flow** එකක්, **When Power Apps calls a flow (V2)** trigger එක සමඟ හදන්න. `FindingID` නමින් **Number** input එකක් එක් කරන්න.',
        '**GembaFindings** සඳහා **Update item** එක් කරන්න: **Id** යනු **FindingID** ය, **Status** යනු `Escalated` ය.',
        '**Respond to a Power App or flow** එක් කරන්න: output නම `Result`, අගය `Escalated`. Save කරන්න.',
        '**Gemba app** tab එක විවෘත කර, finding එකක් තෝරා, **Escalate** tap කරන්න.',
      ],
      hints: ['නම හරියටම ගැළපිය යුතුයි: app එකේ formula එක call කරන්නේ Gemba-Escalate ය.', 'FindingID දිස්වන්නේ dynamic content හි trigger එක යටතේය.'],
      success: 'App එකේ එක් tap එකක්, flow එක වැඩේ කර ආපසු දැනුම් දෙයි.',
    },
    patterns: {
      title: 'ඉක්මන් පරීක්ෂාව: රටා',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['සෑම පිළිතුරක්ම මේ පාඩමේ සටහන් වල ඇත.'],
      success: 'කර්මාන්ත ශාලාවකට අවශ්‍ය බොහෝ දේ රටා පහකින් ආවරණය වේ. ළඟම එකෙන් පටන් ගන්න.',
      quiz: [
        { q: 'Managers දෙදෙනාම එකඟ විය යුතුයි. කුමන approval වර්ගයද?', options: ['Approve/Reject - First to respond', 'Approve/Reject - Everyone must approve', 'Flows දෙකක්, එක් manager කෙනෙකුට එකක් බැගින්'], why: 'Everyone must approve සමඟ, outcome එක Approve වන්නේ සියල්ලන්ම අනුමත කළ විට පමණි. එක් Reject එකකින් එය අවසන් වේ.' },
        { q: 'Forms trigger එක ඔබට දෙන්නේ Response Id එකක් පමණි. පිළිතුරු ලබා ගන්නේ කෙසේද?', options: ['Get response details එක් කිරීම', 'Form එක විවෘත කර ඒවා copy කිරීම', 'දෙවන trigger එකක් එක් කිරීම'], why: 'Get response details, Response Id එක ගෙන පිළිතුරු dynamic content ලෙස ලබා ගනී.' },
        { q: 'Power App එකක button එකක් emails යවා list එකක් යාවත්කාලීන කළ යුතුයි. එම වැඩේ තිබිය යුත්තේ කොහේද?', options: ['Button එකේ formula එකේ', 'දෙවන app එකක', 'Button එක call කරන flow එකක'], why: 'Emails සහ approvals වැනි බර වැඩ flow එකේ තබන්න. App එක එය call කර ප්‍රතිඵලය පෙන්වයි.' },
      ],
    },
  },
  msgs: FLOW_MSGS,
};

export default f4;
