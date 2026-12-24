import type { ModuleSi } from '../course';
import { FLOW_MSGS } from './flow-msgs';

const f2: ModuleSi = {
  title: 'Triggers සහ actions',
  tagline: 'ඔබේ පළමු flow එක හදන්න: trigger එකක්, email එකක්, dynamic content සහ test එකක්',
  learn: [
    {
      title: 'ඔබ වැඩියෙන්ම භාවිත කරන triggers',
      table: {
        head: ['Trigger', 'ආරම්භ වන්නේ'],
        rows: [
          ['When an item is created', 'SharePoint list එකකට අලුත් row එකක් එක් වූ විට. “created or modified” එකක් ද ඇත.'],
          ['When a new email arrives', 'Outlook වෙත email එකක් ලැබුණු විට. යවන්නා, subject හෝ attachments අනුව filter කරන්න.'],
          ['When a new response is submitted', 'Microsoft Forms හි form එකකට කෙනෙක් පිළිතුරු දුන් විට.'],
          ['Recurrence', 'වේලාව පැමිණි විට: සෑම දිනකම 7:00 ට, සෑම සඳුදාවකම.'],
          ['Manually trigger a flow', 'Mobile app එකේ හෝ Teams හි කෙනෙක් button එක ඔබන විට.'],
          ['When Power Apps calls a flow', 'ඔබේ app එකේ button එකක් එය run කරන විට.'],
        ],
      },
    },
    {
      title: 'ඔබ වැඩියෙන්ම භාවිත කරන actions',
      table: {
        head: ['Action', 'කරන දේ'],
        rows: [
          ['Send an email (V2)', 'ඔබේ mailbox එකෙන් හෝ shared එකකින් යවයි'],
          ['Post message in a chat or channel', 'Flow bot ලෙස හෝ ඔබ ලෙස Teams හි post කරයි'],
          ['Create item, Update item', 'List එකක row එකක් එක් කරයි හෝ වෙනස් කරයි'],
          ['Get items', 'Filter එකක් සමඟ rows බොහොමයක් ලබා ගනී'],
          ['Create file', 'SharePoint හෝ OneDrive හි file එකක් save කරයි'],
          ['Start and wait for an approval', 'අසයි, බලා සිටියි, ඉන්පසු outcome එක අනුව ක්‍රියා කරයි'],
        ],
      },
      tip: '+ click කළ පසු, action එක නමින් සොයන්න. Connectors එකින් එක බැලීමට අවශ්‍ය වන්නේ කලාතුරකිනි.',
    },
    {
      title: 'Dynamic content',
      body: [
        'Field එකක click කර, ඉන්පසු ඒ අසල ඇති **අකුණු icon එක** click කරන්න (නැත්නම් `/` type කරන්න), trigger එකෙන් හෝ කලින් action එකකින් අගයක් තෝරන්න.',
        'එය Title වැනි **token** එකක් ලෙස දිස්වේ. සෑම run එකක්ම එය තමන්ගේ data වලින් පුරවයි.',
        'ඔබේ වචන සමඟ tokens මිශ්‍ර කරන්න: `New finding: ` ඉන්පසු **Title** token එක.',
      ],
      tip: 'Email ලිපින OwnerEmail වැනි Text column එකක තබන්න. Flow එකට එය කෙලින්ම To හි දැමිය හැක.',
    },
    {
      title: 'ඔබේ පළමු flow එක, පියවරෙන් පියවර',
      body: [
        '**1. Create** › Automated cloud flow. එයට පැහැදිලි නමක් දී trigger එක තෝරන්න.',
        '**2. Trigger:** site එක සහ list එක තෝරන්න.',
        '**3. Action:** Send an email (V2), trigger එකෙන් ලැබෙන tokens සමඟ.',
        '**4. Save සහ test:** list එකට item එකක් එක් කර, ඉන්පසු run එක බලන්න.',
      ],
    },
  ],
  tasks: {
    create: {
      title: 'Automated flow එකක් හදන්න',
      steps: ['**New flow** (නැත්නම් වම් පැත්තේ **Create**) click කර, ඉන්පසු **Automated cloud flow** තෝරන්න.', 'එය `Gemba - New finding alert` ලෙස නම් කරන්න.', 'SharePoint හි **When an item is created** trigger එක තෝරා **Create** click කරන්න.'],
      hints: ['New flow, My flows හි ඉහළ දකුණේ ඇත.', 'පසුව නම වෙනස් කිරීමට, designer එකේ ඉහළ ඇති නම click කරන්න.'],
      success: 'Designer එක ඔබේ trigger එක, එනම් flow එකේ පළමු card එක සමඟ විවෘත වේ.',
    },
    trigger: {
      title: 'Trigger එක list එකට යොමු කරන්න',
      steps: ['Trigger card එක click කරන්න.', '**Site Address** එක **Gemba Walk** ලෙස ද **List Name** එක **GembaFindings** ලෙස ද සකසන්න.'],
      hints: ['දෙකම වම් පැත්තේ pane එකේ drop-down lists ය.'],
      success: 'දැන් flow එක එක් list එකක් බලා සිටින අතර, එහි columns දනී.',
    },
    email: {
      title: 'Owner ට email කරන්න',
      steps: ['Trigger එක යටින් **+** click කර **Send an email (V2)** එක් කරන්න.', '**To** හි **OwnerEmail** token එක insert කරන්න: field එකේ click කර, ඉන්පසු අකුණු icon එක.', '**Subject** හි `New finding: ` type කර, ඊට පසුව **Title** token එක insert කරන්න.'],
      hints: ['Add an action හි search box එකේ email type කරන්න.', 'Tokens ඇත්තේ list එකේ trigger එකේ නම යටතේය. ඉක්මනින් සොයා ගැනීමට owner කියා සොයන්න.'],
      success: 'නියම පුද්ගලයාට email එක ලැබෙන අතර, එය කුමක් ගැනද කියා subject එක කියයි.',
    },
    body: {
      title: 'Body එකේ විස්තර දමන්න',
      steps: ['**Body** හි, එක් එක් පේළියේ token එකක් සමඟ පේළි තුනක් ලියන්න: `Area: ` සහ **Area**, `Severity: ` සහ **Severity**, `Due: ` සහ **DueDate**.', 'අලුත් පේළියකට [[Enter]] ඔබන්න.'],
      hints: ['වචනය type කර, token එක insert කර, Enter ඔබා, නැවත කරන්න.', 'Token එකක් වැරදි තැනකට ගියොත්, ඊට පසුවම click කර Backspace ඔබන්න.'],
      success: 'List එක විවෘත නොකරම owner ට ක්‍රියා කළ හැක.',
    },
    test: {
      title: 'Save කර test කරන්න',
      steps: ['**Save** click කරන්න.', '**Test** click කර, **Manually** තෝරා, **Test** click කරන්න.', 'දැන් flow එක බලා සිටියි. **Open SharePoint** click කර, **GembaFindings** වෙත අලුත් item එකක් එක් කර, **See the run** click කරන්න.'],
      hints: ['Test භාවිත කළ හැක්කේ flow එක save කළ පසුව පමණි.', 'Save මගින් වැරදි පෙන්වුවොත්, එහි card එකට යාමට flow checker එකේ එකක් click කරන්න.'],
      success: 'සෑම card එකකම කොළ පාට හරි ලකුණු. ඇතුළට ගියේ කුමක්ද, පිටතට ආවේ කුමක්ද කියා බැලීමට card එකක් click කරන්න.',
    },
    teams: {
      title: 'Teams හි ද post කරන්න',
      steps: ['**Edit** click කර, ඉන්පසු email එක යටින් **+** click කර **Post message in a chat or channel** එක් කරන්න.', '**Flow bot** ලෙස, **Channel** එකක post කරන්න: team **Gemba Walk**, channel **Gemba findings**.', '**Message** හි **Title** token එක ඇතුළත් කරන්න. ඉන්පසු save කරන්න.'],
      hints: ['Save කිරීමට පෙර * සහිත සෑම field එකකටම අගයක් අවශ්‍යයි.', 'Action එක සොයා ගැනීමට search box එකේ Teams type කරන්න.'],
      success: 'එක් trigger එකකට ඔබට අවශ්‍ය තරම් actions, පිළිවෙළට ආරම්භ කළ හැක.',
    },
    schedule: {
      title: 'Scheduled flow එකක් හදන්න',
      steps: [
        '`Stores - Monday count reminder` නමින් **Scheduled cloud flow** එකක් හදන්න. සෑම **1 Week** කට වරක්, **Monday** දින නැවත run වන ලෙස සකසන්න.',
        '**Recurrence** card එකේ, **Time Zone** එක **(UTC+05:30) Sri Jayawardenepura** ලෙස ද, **At These Hours** එක `7` ලෙස ද, **At These Minutes** එක `0` ලෙස ද සකසන්න.',
        '`stores@contoso.com` වෙත **Send an email (V2)** එකක්, ඔබේම subject එකක් සහ body එකක් සමඟ එක් කරන්න. Save කරන්න.',
      ],
      hints: ['Create වම් පැත්තේ ඇත. මුලින්ම back ඊතලයෙන් designer එකෙන් පිටවන්න.', 'Time zone එක හිස්ව තැබුවොත්, 7 යනු 7:00 UTC ය, එනම් ශ්‍රී ලංකාවේ 12:30 ය.'],
      success: 'කිසිවෙකු ආරම්භ කළ යුතු නැති flow එකක්. සැමවිටම time zone එක සකසන්න, නැත්නම් එය වැරදි වේලාවක run වේ.',
    },
    pick: {
      title: 'ඉක්මන් පරීක්ෂාව: triggers සහ tokens',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Step එකකට භාවිත කළ හැක්කේ ඊට පෙර run වූ දේ පමණි.'],
      success: 'Trigger, actions, tokens: සෑම flow එකක්ම එපමණයි. ඊළඟට, එයට තීරණ ගැනීමට ඉගැන්වීම.',
      quiz: [
        { q: 'Supplier කෙනෙකුගේ email එකක් ලැබුණු විට flow එකක් ආරම්භ කරන trigger එක කුමක්ද?', options: ['Recurrence', 'When a new email arrives', 'When an item is created'], why: 'Outlook trigger එක. නියම emails පමණක් flow එක ආරම්භ කරන ලෙස එය යවන්නා, subject හෝ attachments අනුව filter කරන්න.' },
        { q: 'Token එකක අගය එන්නේ කොහෙන්ද?', options: ['එම run එකේම trigger එකෙන් හෝ කලින් action එකකින්', 'පසුගිය run එකෙන්', 'සෑම run එකකටම පෙර ඔබ එය type කරයි'], why: 'Dynamic content යනු කලින් steps වලින් ලැබෙන data ය. ඒ නිසා step එකකට ඊට පසුව එන දෙයක් භාවිත කළ නොහැක.' },
        { q: 'List එක owner ගේ ලිපිනය OwnerEmail නම් Text column එකක තබන්නේ ඇයි?', options: ['SharePoint හි Person columns වලට ඉඩ නැත', 'Text columns ඉක්මනින් load වේ', 'Flow එකට එය කෙලින්ම To හි දැමිය හැක'], why: 'සරල email ලිපිනයක් කිසිවක් වෙන් කිරීමකින් තොරව කෙලින්ම To හි වැඩ කරයි.' },
      ],
    },
  },
  msgs: FLOW_MSGS,
};

export default f2;
