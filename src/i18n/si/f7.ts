import type { ModuleSi } from '../course';
import { FLOW_MSGS } from './flow-msgs';

const f7: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය: critical reminder එක',
  tagline: 'මුල සිට අග දක්වා එක් flow එකක් සැලසුම් කරන්න, හදන්න, ආරක්ෂා කරන්න, test කරන්න, share කරන්න',
  learn: [
    {
      title: 'අවශ්‍ය දේ',
      body: [
        'සෑම උදෑසනකම 7:00 ට, **due date එක පසු වූ**, **severity 4 හෝ 5** සහිත සෑම **open** finding එකකම owner ට Gemba mailbox එකෙන් email එකක් ලැබේ.',
        'Teams හි Gemba findings channel එකට critical findings ගණන සහිත **එක්** පණිවිඩයක් ලැබේ.',
        'Flow එක fail වුණොත්, `gemba@contoso.com` ට ඒ ගැන දැනගන්න ලැබේ.',
      ],
      tip: 'එය කුඩා පියවරවලින් හදා, එක් එක් පියවරට පසු save කරන්න.',
    },
    {
      title: 'කොටු ලෙස සැලැස්ම',
      body: ['**Recurrence:** සෑම දිනකම, 07:00, ශ්‍රී ලංකා වේලාව.', '**Get items:** open, severity 4 හෝ ඊට වැඩි, overdue.', '**Apply to each:** owner ට email කිරීම.', '**Teams:** ගණන සහිත එක් පණිවිඩයක්.', 'ඒ සියල්ල වටා **Try සහ Catch**.'],
    },
    {
      title: 'ප්‍රයෝජනවත් කොටස්',
      table: {
        head: ['අවශ්‍ය දේ', 'භාවිත කරන්න'],
        rows: [
          ['Severity 4 හෝ ඊට වැඩි', 'Severity ge 4 (quotes නැත: එය අංකයකි)'],
          ['Due date එක පසු වූ', 'DueDate lt \'@{utcNow()}\''],
          ['කියවිය හැකි දිනයක්', 'formatDateTime(…, \'dd MMM yyyy\')'],
          ['Items කීයක්ද', 'Get items හි value වටා length(…)'],
        ],
      },
    },
    {
      title: 'සෑම flow එකකටම ඔබේ checklist එක',
      body: [
        '1. Trigger, steps, පුද්ගලයන් සහ ව්‍යතිරේක මුලින්ම ලියා තැබීම.',
        '2. පැහැදිලි trigger එකක්, නම් කළ actions, පරීක්ෂා කළ tokens.',
        '3. Get items හි filter එක. Conditions සහ loops අවශ්‍ය තැන පමණි.',
        '4. නියම රටාව: approval, reminder, Forms හෝ Power Apps.',
        '5. Owners ට Try සහ Catch දැනුම්දීමක් සමඟ test කර ඇත.',
        '6. Co-owners, shared mailbox එකක්, description එකක්, premium පුදුම කිරීම් නැත.',
      ],
    },
  ],
  tasks: {
    schedule: {
      title: 'Flow එක නියමිත වේලාවට ආරම්භ කරන්න',
      steps: ['සෑම **1 Day** කට වරක් නැවත run වන, `Gemba - Daily critical reminder` නම් **Scheduled cloud flow** එකක් හදන්න.', '**Recurrence** හි time zone එක **(UTC+05:30) Sri Jayawardenepura** ලෙස ද, පැය `7` ලෙස ද, මිනිත්තු `0` ලෙස ද සකසන්න.'],
      hints: ['Create › Scheduled cloud flow.', 'පැය සහ time zone ඇත්තේ Recurrence card එකේය.'],
      success: 'සැලැස්මේ පළමු කොටුව අවසන්.',
    },
    filter: {
      title: 'Critical overdue findings ලබා ගන්න',
      steps: ['**GembaFindings** සඳහා **Get items** එක් කරන්න.', 'Open වූ, severity 4 හෝ ඊට වැඩි, due date එක පසු වූ findings සඳහා filter කරන්න.'],
      hints: ['පරීක්ෂා තුනක් and මගින් එකතු කරන්න.', 'Severity යනු අංකයක් නිසා 4 ට quotes නැත: Severity ge 4.', 'දින පරීක්ෂාව overdue reminder එකේ එකමයි: DueDate lt \'@{utcNow()}\'.'],
      success: 'Findings 130 න් තුනක්.',
    },
    emails: {
      title: 'Team එකේ mailbox එකෙන් එක් එක් owner ට email කරන්න',
      steps: ['`gemba@contoso.com` වෙතින් **OwnerEmail** වෙත **Send an email from a shared mailbox (V2)** එකක් එක් කරන්න.', 'Subject එකේ **Title** ද, body එකේ `10 Dec 2026` ලෙස ලියූ due date එක ද දමන්න.'],
      hints: ['Get items වෙතින් OwnerEmail තෝරන්න, එවිට loop එක ඔබ වෙනුවෙන් එක් වේ.', 'දිනය සඳහා fx භාවිත කරන්න: formatDateTime( ), වරහන් තුළ DueDate insert කර, ඉන්පසු quotes තුළ format එක.'],
      success: 'එක් එක් owner ට තමන්ගේම finding එක ගැන එක් email එකක් ලැබේ.',
    },
    count: {
      title: 'කීයක් තිබේදැයි channel එකට කියන්න',
      steps: ['Loop එකට පහළින්, **Gemba Walk**, **Gemba findings** වෙත **Post message in a chat or channel** එක් කරන්න.', 'Overdue වූ critical findings කීයක් තිබේදැයි කියන්න. අංකය type නොකර ගණනය කරන්න.'],
      hints: ['fx හි, වරහන් තුළ Get items හි value සමඟ length( ) භාවිත කරන්න.', 'Loop එකේ 1 බැගින් වැඩි වන variable එකක් ද වැඩ කරයි.'],
      success: 'දිනකට එක් පණිවිඩයක්, මිනිසුන්ට ක්‍රියා කළ හැකි අංකයක් සමඟ.',
    },
    protect: {
      title: 'Try සහ Catch එක් කරන්න',
      steps: ['Trigger එකට පහළින් ඇති steps, එම පිළිවෙළටම, `Try` නම් **Scope** එකකට ගෙන යන්න.', 'ඊට පහළින්, Try fail හෝ time out වූ පසු පමණක් run වන `Catch` නම් **Scope** එකක් එක් කරන්න.', 'Catch තුළ `gemba@contoso.com` වෙත email කරන්න.'],
      hints: ['… › Cut action, ඉන්පසු scope එක තුළ + › Paste. Get items වලින් පටන් ගන්න.', 'Run after ඇත්තේ Catch card එකේ Settings හිය.'],
      success: 'එය 7:00 ට කැඩුණොත්, ඔබ 7:01 ට දනී.',
    },
    tidy: {
      title: 'නම් කරන්න, පැහැදිලි කරන්න, share කරන්න',
      steps: ['තවමත් default නම ඇති සෑම card එකක්ම නම් කර save කරන්න.', 'Flow එකේ page එකේ **Description** එකක් ලියා, **Digital Team** group එක owner කෙනෙක් ලෙස එක් කරන්න.'],
      hints: ['Default නම් යනු Get items සහ Apply to each වැනි ඒවාය.', 'Description: අරමුණ, owner, එය run වන්නේ කවදාද, එය භාවිත කරන list එක.'],
      success: 'එය තවදුරටත් ඔබේ flow එක නොවේ: එය team එකේ එකයි.',
    },
    test: {
      title: 'නිම කළ flow එක test කරන්න',
      steps: ['Save කර, ඉන්පසු **Test** › **Manually**.', 'Run එකේ cards විවෘත කරන්න. ඉන්පසු **Outlook** හි emails තුනත් **Teams** හි පණිවිඩයත් බලන්න.'],
      hints: ['Card එකක් රතු නම්, එහි පණිවිඩය හේතුව කියයි.', 'Test කළ පසු යමක් වෙනස් කළාද? නැවත test කරන්න: ගණන් ගැනෙන්නේ save කළ version එක පමණි.'],
      success: 'සැලසුම් කළා, හැදුවා, ආරක්ෂා කළා, share කළා, ඔප්පු කළා. ඔබට විශ්වාස කළ හැකි flow එකක්.',
    },
    ready: {
      title: 'අවසාන පරීක්ෂාව: run කිරීමට සූදානම්',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['සටහන් වල checklist එක තුනම ආවරණය කරයි.'],
      success: 'ලියා තබන්න, කල් ඇතිව filter කරන්න, owners ට දැනුම් දෙන්න, කිසිදා එක් පුද්ගලයෙක් මත රඳා නොසිටින්න. ඉතා හොඳයි!',
      quiz: [
        { q: 'Designer එක විවෘත කිරීමට පෙර ඔබ ලියා තබන්නේ කුමක්ද?', options: ['Trigger, steps, පුද්ගලයන් සහ වැරදිය හැකි දේ', 'එක් එක් variable එකේ නම', 'Cards වල පාට'], why: 'මුලින්ම සරල වචන. පේළි හතරකින් කියන්න බැරි නම්, එය හදන්න තවම සූදානම් නැත.' },
        { q: 'ඔබේ flow එක මාස ගණනක් වැඩ කර ඇත. ඔබ සති තුනක නිවාඩුවකට යයි. එය ආරක්ෂිතව තබන්නේ කුමක්ද?', options: ['සගයෙකුට ඔබේ password එක දීම', 'ඔබ ආපසු එන තුරු එය off කිරීම', 'Co-owners, shared mailbox එකක් සහ එය fail වූ විට දැනුම්දීමක්'], why: 'අන් අයට එය නිවැරදි කළ හැක, එය ඔබේ mailbox එක මත රඳා නොපවතී, එය fail වූ විට කෙනෙක් දැනගනී.' },
        { q: 'ඔබට අවශ්‍ය නැති findings ඉවත් කිරීමට හොඳම තැන කොහේද?', options: ['Loop එක තුළ condition එකක', 'Filter එකක් සමඟ Get items හි', 'Email එකේ'], why: 'කල් ඇතිව filter කරන්න: අඩු items, අඩු requests, වේගවත් flow එකක්.' },
      ],
    },
  },
  msgs: FLOW_MSGS,
};

export default f7;
