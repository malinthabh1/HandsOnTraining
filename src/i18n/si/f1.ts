import type { ModuleSi } from '../course';
import { FLOW_MSGS } from './flow-msgs';

const f1: ModuleSi = {
  title: 'ආරම්භ කිරීම',
  tagline: 'Flow වර්ග, designer එක, licences සහ සැලැස්මක්',
  learn: [
    {
      title: 'Power Automate භාවිත වන්නේ කුමකටද',
      body: [
        'Power Automate ඔබ වෙනුවට දිනපතා කරන වැඩ කරයි. **Flow** එකක් තමන්ම ආරම්භ වී, emails යවයි, Teams හි post කරයි, lists යාවත්කාලීන කරයි, නැත්නම් අනුමැතිය ඉල්ලයි.',
        'සෑම flow එකකම **එක් trigger එකක්** (එය ආරම්භ කරන දේ) සහ ඉන්පසු **actions** (එය කරන දේ) ඉහළ සිට පහළට ඇත.',
      ],
      tip: 'මේ පාඨමාලාව Power Apps මූලික පාඨමාලාවේ Gemba walk උදාහරණය දිගටම ගෙන යයි: SharePoint list එකක findings, එක් එක් එකට owner කෙනෙක් සහ due date එකක් සමඟ.',
    },
    {
      title: 'Flow වර්ග',
      table: {
        head: ['වර්ගය', 'ආරම්භ වන්නේ', 'උදාහරණය'],
        rows: [
          ['Automated', 'සිදුවීමකින්', 'අලුත් list item එකක්, email එකක් හෝ form පිළිතුරක්'],
          ['Instant', 'Button එකකින්', 'Mobile app එකේ, Teams හි හෝ Power App එකක'],
          ['Scheduled', 'නියමිත වේලාවට', 'සෑම උදෑසනකම 7:00 ට'],
          ['Desktop', 'Windows PC එකක', 'Clicks සහ type කිරීම් නැවත කරයි (වෙනම මාතෘකාවක්)'],
        ],
      },
    },
    {
      title: 'Flow designer එක බැල්මකින්',
      body: [
        'Flow එක **cards** තීරුවකි: මුලින්ම trigger එක, ඉන්පසු actions.',
        'Card එකක් select කළ විට, එහි settings වම් පැත්තේ **configuration pane** එකේ විවෘත වේ: Parameters, Settings, Code view සහ About.',
        'Cards දෙකක් අතර ඇති **+** එතැනට step එකක් එක් කරයි.',
        'ඉහළින්: **Flow checker** වැරදි සොයයි, **Save** ඔබේ වෙනස්කම් තබා ගනී, **Test** flow එක run කරයි.',
      ],
      keys: ['Flow එක save කරන්න', 'Undo', 'Redo'],
      tip: 'මේ පුහුණුවේ, ඉහළ ඇති tabs යනු ඔබේ flows වැඩ කරන apps ය: SharePoint, Outlook, Teams, Forms සහ Power App එකක්. එහිදී ඔබට item එකක් එක් කර හෝ email එකක් කියවා, ඔබේ flow එක ප්‍රතිචාර දක්වන හැටි බැලිය හැක.',
    },
    {
      title: 'Licences සහ connectors',
      table: {
        head: ['Connector', 'වර්ගය', 'Licence'],
        rows: [
          ['SharePoint, Outlook, Teams, OneDrive, Excel', 'Standard', 'Microsoft 365'],
          ['Forms, Planner, Approvals, Notifications', 'Standard', 'Microsoft 365'],
          ['SQL Server, Dataverse', 'Premium', 'Power Automate Premium'],
          ['HTTP, custom connectors, gateway data', 'Premium', 'Power Automate Premium'],
        ],
      },
      tip: 'Premium connector එකකට flow එකේ owner ට Premium licence එකක් අවශ්‍යයි. Instant flow එකකට නම්, එය run කරන සැමටම එකක් අවශ්‍යයි.',
    },
    {
      title: 'හදන්න පෙර සැලසුම් කරන්න',
      body: [
        '**එය ආරම්භ කරන්නේ කුමක්ද?** සිදුවීමක්, button එකක් හෝ වේලාවක්. හරියටම කියන්න.',
        '**කුමක් සිදු විය යුතුද?** සෑම පියවරක්ම, පිළිවෙළට.',
        '**කවුද, කොහේද?** පුද්ගලයන්, channels, lists සහ folders. නම් නොව groups භාවිත කරන්න.',
        '**කුමක් වැරදිය හැකිද?** නැති data, owner කෙනෙක් නැති වීම, සති අන්තයක්. එවිට කුමක් වන්නේද කියා තීරණය කරන්න.',
      ],
      tip: 'මුලින්ම එය කඩදාසියක කොටු ලෙස අඳින්න. මිනිත්තු පහක් ගත වන අතර පැය ගණනක් ඉතිරි වේ.',
    },
  ],
  tasks: {
    open: {
      title: 'Designer එකේ flow එකක් විවෘත කරන්න',
      steps: ['**My flows** හි, **Gemba - Notify owner on new finding** අසල **Edit** click කරන්න.', 'පළමු card එක, **When an item is created**, click කර එහි parameters කියවන්න.', 'ඉන්පසු **Send an email (V2)** click කරන්න.'],
      hints: ['පළමු card එක trigger එකයි.', 'ඔබ click කරන card එකේ settings වම් පැත්තේ විවෘත වේ.'],
      success: 'එක් trigger එකක්, එක් action එකක්. තැඹිලි පාට tokens සෑම run එකකදීම අලුත් item එකෙන් පිරවේ.',
    },
    read: {
      title: 'Flow එක කියවන්න',
      steps: ['Cards දෙකම බලා ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Trigger එකේ List Name මගින් එය බලා සිටින්නේ කුමක්ද කියා දැනගත හැක.', 'Email එකේ To field එක බලන්න.'],
      success: 'ඕනෑම flow එකක් මේ විදියට කියවිය හැක: ආරම්භ කරන දේ, ඉන්පසු සිදු වන දේ, ඉහළ සිට පහළට.',
      quiz: [
        {
          q: 'මේ flow එක ආරම්භ කරන්නේ කුමක්ද?',
          options: ['Inbox එකේ අලුත් email එකක්', 'GembaFindings list එකේ අලුත් item එකක්', 'Mobile app එකේ button එකක්'],
          why: 'Trigger එක පළමු card එකයි: GembaFindings list එක මත When an item is created.',
        },
        {
          q: 'Email එක ලැබෙන්නේ කාටද?',
          options: ['සැමවිටම එකම පුද්ගලයාට', 'Team එකේ සැමට', 'අලුත් finding එකේ OwnerEmail හි ඇති ලිපිනයට'],
          why: 'To හි OwnerEmail token එක ඇත. Flow එක run වන සෑම වරකම එය අලුත් item එකෙන් පිරවේ.',
        },
      ],
    },
    run: {
      title: 'එය run වන හැටි බලන්න',
      steps: ['ඉහළ ඇති **SharePoint** tab එක විවෘත කරන්න. **GembaFindings** හි **New** click කර finding එකක් save කරන්න.', 'දිස්වන පණිවිඩයේ **See the run** click කරන්න.', '**Outlook** tab එක විවෘත කර ඔබේ flow එක යැවූ email එක කියවන්න.'],
      hints: ['උදාහරණ finding එකක් පුරවා ඇති නිසා, එය එලෙසම save කළ හැක.', 'පණිවිඩය නැති වී ඇත්නම්, My flows හි flow එකේ නම විවෘත කරන්න: සෑම run එකක්ම 28-day run history හි ඇත.'],
      success: 'ඔබ row එකක් එක් කළා, මොහොතකින් owner ට email එකක් ලැබුණා. එය යැවීමට කිසිවෙකුට මතක තබා ගැනීමට සිදු වූයේ නැත.',
    },
    edit: {
      title: 'Subject එක වෙනස් කර save කරන්න',
      steps: ['Designer එකේ flow එක විවෘත කර **Send an email (V2)** click කරන්න.', '**Subject** එකේ මුලට, `New finding:` ට පෙර, `Gemba: ` දමන්න. **Title** token එක තබා ගන්න.', '[[Ctrl + S]] ඔබන්න, නැත්නම් **Save** click කරන්න.'],
      hints: ['Subject field එකේ මුල් තැනම click කර, ඉන්පසු type කරන්න.', 'ඔබ save කරන තුරු flow එකේ නම අසල Not saved පෙන්වයි.'],
      success: 'ඔබේ වචන සහ tokens නිදහසේ මිශ්‍ර කළ හැක. වෙනසක් බලපාන්නේ ඔබ save කළ පසු ඊළඟ run එකේ සිටය.',
    },
    types: {
      title: 'ඉක්මන් පරීක්ෂාව: flow වර්ග',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['සිදුවීමක්ද, button එකක්ද, වේලාවක්ද?'],
      success: 'වර්ගය නම් කර ඇත්තේ flow එක ආරම්භ කරන දේ අනුවයි.',
      quiz: [
        { q: 'සෑම සඳුදාවකම 7:00 ට report එකක් යා යුතුයි. කුමන flow වර්ගයද?', options: ['Automated cloud flow', 'Instant cloud flow', 'Scheduled cloud flow'], why: 'Scheduled flows, Recurrence trigger එක මගින් නියමිත වේලාවට ආරම්භ වේ.' },
        { q: 'Form එකක් submit කරන සෑම වරම යමක් සිදු විය යුතුයි. කුමන වර්ගයද?', options: ['Automated cloud flow', 'Instant cloud flow', 'Desktop flow'], why: 'Automated flows ආරම්භ වන්නේ සිදුවීමකිනි: අලුත් item එකක්, අලුත් email එකක්, submit කළ form එකක්.' },
        { q: 'Flow එකකට triggers කීයක් තිබේද?', options: ['එකක්', 'එක් action එකකට එකක් බැගින්', 'ඔබ කැමති තරම්'], why: 'සෑම flow එකකටම හරියටම එක් trigger එකක් ඇත, ඉන්පසු ඉහළ සිට පහළට run වන actions.' },
      ],
    },
    licences: {
      title: 'ඉක්මන් පරීක්ෂාව: licences',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Standard connectors Microsoft 365 සමඟ ලැබේ.'],
      success: 'Connector එකක් මත හදන්න පෙර Premium ලේබලය තිබේදැයි බලන්න.',
      quiz: [
        { q: 'ඔබේ scheduled flow එක SharePoint, Outlook සහ Teams භාවිත කරයි. එයට අවශ්‍ය licence එක කුමක්ද?', options: ['Microsoft 365 ප්‍රමාණවත්', 'ඔබට Power Automate Premium', 'Email එක ලැබෙන සැමට Power Automate Premium'], why: 'මේවා standard connectors වන අතර, Microsoft 365 ඒවා ආවරණය කරයි.' },
        { q: 'Instant flow එකක් SQL Server table එකක් කියවයි. Power Automate Premium අවශ්‍ය කාටද?', options: ['කාටවත් නැත', 'Owner ට පමණයි', 'Owner ට සහ එය run කරන සැමට'], why: 'SQL Server යනු premium connector එකකි. Instant flows සඳහා, ඒවා run කරන සැමට licence එක අවශ්‍යයි.' },
      ],
    },
    plan: {
      title: 'ඉක්මන් පරීක්ෂාව: flow එක සැලසුම් කරන්න',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['ඔබේ වචනවලින් වෙනත් කෙනෙකුට එය හදන්න සිදු වනවා යැයි සිතන්න.'],
      success: 'ආරම්භ කරන දේ, සිදු වන දේ, කවුද සහ කොහේද, වැරදිය හැකි දේ: designer එක විවෘත කිරීමට පෙර පේළි හතරක්.',
      quiz: [
        { q: '“එය ආරම්භ කරන්නේ කුමක්ද?” යන්නට, හදන්න තරම් පැහැදිලි පිළිතුර කුමක්ද?', options: ['Floor එකේ යමක් වැරදුණු විට', 'Severity 4 හෝ 5 සහිත අලුත් finding එකක්', 'නිතිපතා'], why: 'හරියටම කියන්න: සිදුවීමක්, button එකක් හෝ වේලාවක්. මෙය list සිදුවීමත් කොන්දේසියත් නම් කරයි.' },
        { q: 'Flow එක maintenance team එකට දැනුම් දිය යුතුයි. එය ලියිය යුත්තේ කාටද?', options: ['ඔබ හොඳින්ම දන්නා technician ට', 'Group එකකට හෝ shared mailbox එකකට', 'ඔබටම, ඉන්පසු ඔබ එය forward කරයි'], why: 'පුද්ගලයන් මාරු වේ, නිවාඩු යයි. Groups සහ shared mailboxes නිසා flow එක දිගටම වැඩ කරයි.' },
      ],
    },
  },
  msgs: FLOW_MSGS,
};

export default f1;
