import type { ModuleSi } from '../course';
import { FLOW_MSGS } from './flow-msgs';

const f5: ModuleSi = {
  title: 'Test, run සහ නිවැරදි කිරීම',
  tagline: 'Run history කියවන්න, පොදු errors නිවැරදි කරන්න, flow එකක් fail වූ විට දැනුම්දීමක් ලබා ගන්න',
  learn: [
    {
      title: 'Test සහ run history',
      body: [
        '**Test** › **Manually**, ඔබ trigger එක කරන තුරු බලා සිටියි: item එක එක් කිරීම, email එක යැවීම.',
        '**Test** › **Automatically**, මෑත run එකක data නැවත භාවිත කරයි. නිවැරදි කිරීමක් පරීක්ෂා කිරීමට ඉක්මන්ම ක්‍රමය එයයි.',
        'Flow එකේ page එකේ **28-day run history** එකක් ඇත. සෑම card එකකටම ඇතුළට ගිය දේ සහ පිටතට ආ දේ බැලීමට run එකක් විවෘත කරන්න. රතු එක fail වූ එකයි.',
      ],
    },
    {
      title: 'පොදු errors',
      table: {
        head: ['ඔබට පෙනෙන්නේ', 'බොහෝ විට තේරුම', 'උත්සාහ කරන්න'],
        rows: [
          ['401 හෝ 403 Forbidden', 'Connection එකට access නැත', 'Permissions හෝ connection එක පරීක්ෂා කරන්න'],
          ['404 Not Found', 'Item එක, file එක හෝ folder එක නොපවතී', 'Site, list නම හෝ path එක පරීක්ෂා කරන්න'],
          ['400 Bad Request', 'අගයක් හෝ expression එකක් වැරදියි', 'දින, අංක සහ හිස් fields පරීක්ෂා කරන්න'],
          ['429 Too many requests', 'Calls ඕනෑවට වඩා වැඩියි, ඕනෑවට වඩා වේගවත්', 'වැඩියෙන් filter කර, loops අඩු කරන්න'],
          ['Flow එක කිසිදා ආරම්භ නොවේ', 'Trigger එක සපුරා නැත, නැත්නම් flow එක off', 'Trigger එකත්, එය on ද කියාත් පරීක්ෂා කරන්න'],
        ],
      },
      tip: 'Expression එකක් තුළ ඇති error එකක් InvalidTemplate ලෙස පෙන්වයි. එය බොහෝ විට හිස් දිනයක් හෝ හිස් අංකයකි.',
    },
    {
      title: 'Fail වීම් ගැන දැනගන්න: Try සහ Catch',
      body: [
        'ප්‍රධාන steps `Try` නම් **Scope** එකක දමන්න.',
        'ඊට පහළින් `Catch` නම් දෙවන **Scope** එකක් එක් කරන්න. එහි **Settings** හි **Run after** යටතේ, **Has failed** සහ **Has timed out** tick කර, **Is successful** ඉවත් කරන්න.',
        'Catch හි, flow එකේ නම සමඟ flow එකේ owners ට email කරන්න හෝ post කරන්න.',
      ],
      tip: 'Flows fail වන්නේ නිහඬවය. දැනුම්දීමක් නැත්නම්, ඔබට මුලින්ම දැනගන්න ලැබෙන්නේ reminder එකක් මග හැරුණු විටය.',
    },
    {
      title: 'Cards ගෙන යාම',
      body: ['Card එකක් වෙනත් **+** එකකට ඇදගෙන යන්න, නැත්නම් එය select කර **…** › **Cut action**, ඉන්පසු **+** › **Paste** භාවිත කරන්න.'],
    },
  ],
  tasks: {
    read: {
      title: 'Fail වූ run එකක් කියවන්න',
      steps: ['**My flows** හි **Gemba - New finding alert** නම click කරන්න.', '**28-day run history** හි **Failed** වූ run එක විවෘත කරන්න.', 'රතු card එකේ පණිවිඩය කියවා, ඉන්පසු ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['Flow එකේ page එක බැලීමට Edit නොව, එහි නම click කරන්න.', 'Fail වූ card එක වම් පැත්තේ තමන්ම විවෘත වේ.'],
      success: 'රතු card එකත් එහි පණිවිඩයත් කොතැනද, ඇයිද කියා කියයි. සෑම නිවැරදි කිරීමක්ම එතැනින් පටන් ගන්න.',
      quiz: [
        { q: 'Fail වූයේ කුමන card එකද?', options: ['When an item is created', 'Email the owner', 'දෙකම'], why: 'Trigger එකේ කොළ පාට හරි ලකුණක් ඇත. Email the owner රතු ය: flow එක එතැන නැවතුණා.' },
        { q: 'වැරදුණේ කුමක්ද?', options: ['Owner ගේ mailbox එක පිරී ඇත', 'ඔබට list එකට access නැත', 'formatDateTime ට කිසිවක් ලැබුණේ නැත: finding එකට due date එකක් නැත'], why: 'පණිවිඩය කියන්නේ අගය ‘Null’ වර්ගයේ බවයි, එනම් හිස් ය. මේ finding එක save කර ඇත්තේ DueDate එකක් නැතිවය.' },
      ],
    },
    blank: {
      title: 'හිස් දිනය නිවැරදි කරන්න',
      steps: [
        'Flow එක edit කර **Email the owner** click කරන්න. **Body** හි දම් පාට දින token එක click කරන්න.',
        'එය `if(empty(triggerOutputs()?[\'body/DueDate\']), \'no date\', formatDateTime(triggerOutputs()?[\'body/DueDate\'], \'dd MMM yyyy\'))` ලෙස වෙනස් කර **Update** click කරන්න.',
        'Save කරන්න. ඉන්පසු **Test** › **Automatically**: එය fail වූ finding එක සමඟම නැවත run වේ.',
      ],
      hints: ['if අගයන් තුනක් ගනී: පරීක්ෂාවක්, එය true වන විට පිළිතුර, එය false වන විට පිළිතුර.', 'Automatically භාවිත කරන්නේ අලුත්ම run එකයි, ඒ නිසා අලුත් items එක් කිරීමට පෙර test කරන්න.'],
      success: 'නිවැරදි කළා, එය කැඩූ data වලින්ම ඔප්පු කළා.',
    },
    notfound: {
      title: '404 Not Found එකක් නිවැරදි කරන්න',
      steps: ['**Supplier - Save attachments** හි fail වූ run එක විවෘත කර පණිවිඩය කියවන්න.', '**SharePoint** › **Documents** හි folders බලන්න.', 'Flow එකේ **Folder Path** එක නිවැරදි කර save කරන්න.'],
      hints: ['404 යනු එම දෙය එතැන නැති බවයි. Path එක folder එකේ නම සමඟ අකුරෙන් අකුර සසඳන්න.', 'Card එක For each attachment loop එක තුළ ඇත.'],
      success: 'අඩු වූයේ එක් අකුරකි. Path එකක් හරියටම ගැළපිය යුතුයි.',
    },
    forbidden: {
      title: '403 Forbidden එකක් නිවැරදි කරන්න',
      steps: ['**Stores - Weekly stock email** හි fail වූ run එක විවෘත කර පණිවිඩය කියවන්න.', 'Flow එක edit කර **Email the stores team** click කරන්න. **Parameters** හි පහළින්, connection එක ඔබේම account එකට වෙනස් කරන්න.', 'Save කර, ඉන්පසු **Test** › **Manually**.'],
      hints: ['Connection යනු card එක run වන account එකයි.', 'ඔබේම account එක (you) ලෙස සලකුණු කර ඇති එකයි.'],
      success: 'එම account එක සේවයෙන් ඉවත් වූ කෙනෙකුගේ එකකි. ඊළඟ පාඩමේදී, එක් පුද්ගලයෙක් මත රඳා නොපවතින flows හදමු.',
    },
    never: {
      title: 'කිසිදා ආරම්භ නොවන flow එකක් නිවැරදි කරන්න',
      steps: ['මිනිසුන් **5S audit** form එක submit කරයි, නමුත් list එකට කිසිවක් නොලැබේ. **5S audit - Save to list** හි page එක විවෘත කරන්න.', 'හේතුව සොයා, එය නිවැරදි කරන්න.', '**Forms** tab එකේ form එක submit කර, run එක බලන්න.'],
      hints: ['Fail වූ run එකක් නැත, ඒ නිසා flow එක කිසිදා ආරම්භ වී නැත.', 'එය on ද?'],
      success: 'කිසිදු run එකක් නැත්නම්, trigger එකත් On switch එකත් බලන්න.',
    },
    trycatch: {
      title: 'Flow එකක් fail වූ විට දැනුම්දීමක් ලබා ගන්න',
      steps: [
        '**Gemba - Overdue reminder** edit කරන්න. **Recurrence** යටින් **Scope** එකක් එක් කර එය `Try` ලෙස නම් කරන්න.',
        '**Get overdue findings** ද ඉන්පසු **For each finding** ද එය තුළට ගෙන යන්න: **…** › **Cut action**, ඉන්පසු scope එක තුළ **+** › **Paste**.',
        '**Try** ට පහළින් `Catch` නමින් තවත් **Scope** එකක් එක් කරන්න. එහි **Settings** හි **Run after** එක **Has failed** සහ **Has timed out** පමණක් ලෙස සකසන්න.',
        '**Catch** තුළ, මේ flow එක fail වූ බව `gemba@contoso.com` වෙත email කරන්න. Save කරන්න.',
      ],
      hints: ['Card එකක නම වෙනස් කිරීමට pane එකේ ඉහළ ඇති එහි නම click කරන්න.', 'මුලින්ම Has failed සහ Has timed out tick කර, ඉන්පසු Is successful ඉවත් කරන්න.', 'Try තුළ පිළිවෙළ තබා ගන්න: මුලින්ම findings ලබා ගැනීම, ඉන්පසු loop එක.'],
      success: 'දැන්, owners reminder එකක් නැති බව දැකීමට පෙර ඔබට ගැටලුව ගැන දැනගත හැක.',
    },
    errors: {
      title: 'ඉක්මන් පරීක්ෂාව: errors',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['පොදු errors වගුව සටහන් වල ඇත.'],
      success: 'බොහෝ fail වීම් අංක හතරකින් පැහැදිලි වේ: 400, 403, 404 සහ 429.',
      quiz: [
        { q: 'Run එකක් 429 Too many requests ලෙස fail වේ. උදව් වන්නේ කුමක්ද?', options: ['වැඩියෙන් filter කර loops අඩු කිරීම', 'Flow එක on කිරීම', 'Account එකට වැඩි access දීම'], why: '429 යනු throttling ය: කෙටි කාලයක calls ඕනෑවට වඩා වැඩියි. අඩුවෙන් ලබා ගෙන, අඩුවෙන් loop කරන්න.' },
        { q: 'Action එකක් 403 Forbidden ලෙස fail වේ. මුලින්ම පරීක්ෂා කරන්නේ කුමක්ද?', options: ['Date format එක', 'Connection එකේ account එකට access තිබේද', 'File එක තිබේද'], why: '401 සහ 403 access ගැනයි. 404 යනු යමක් එතැන නැති බවයි, 400 යනු අගයක් වැරදි බවයි.' },
        { q: 'Run history හි run එකක් කොපමණ කල් තබා ගනීද?', options: ['පැය 24', 'දින 28', 'සදහටම'], why: 'දින 28 කි. ඊට වඩා දිගු වාර්තාවක් අවශ්‍ය නම්, flow එකෙන් list එකකට ලියවන්න.' },
      ],
    },
  },
  msgs: FLOW_MSGS,
};

export default f5;
