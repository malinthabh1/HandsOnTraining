import type { ModuleSi } from '../course';
import { PA_MSGS } from './pa-msgs';

const c5: ModuleSi = {
  title: 'Test, publish සහ share',
  tagline: 'App එක test කිරීම, App checker ගැටලු නිවැරදි කිරීම, publish කිරීම, එය සහ එහි data share කිරීම',
  learn: [
    {
      title: 'එය test කරන්න',
      body: [
        'හදන අතරතුර **Preview** ([[F5]]). ඉන්පසු **phone** එකක, floor එකේ **සැබෑ user** කෙනෙකු සමඟ සහ **සැබෑ ප්‍රමාණ** (items 2,000+) සමඟ test කරන්න.',
        '**App checker** (stethoscope එක) formula errors, delegation warnings (Performance) සහ accessibility ගැටලු පෙන්වයි. Publish කිරීමට පෙර ඒවා සියල්ල ඉවත් කරන්න.',
        '**Monitor** (Advanced tools) මගින් app එක එහි data වෙත කරන සෑම call එකක්ම සහ එයට ගත වන කාලය පෙන්වයි.',
      ],
    },
    {
      title: 'Save සහ publish',
      table: {
        head: ['ක්‍රියාව', 'සිදු වන්නේ', 'එය දකින්නේ'],
        rows: [
          ['Save', 'අලුත් version එකක්', 'ඔබ සහ co-owners'],
          ['Publish', 'එම version එක live වේ', 'App එක share කළ සැම'],
          ['Version history', 'සියලු versions බැලීම, පැරණි එකක් publish කිරීම', 'සැමට ආපසු පෙරළේ'],
        ],
      },
    },
    {
      title: 'App එක සහ එහි data share කරන්න',
      body: [
        'App එක පුද්ගලයාගෙන් පුද්ගලයාට නොව, **group** එකක් (Line supervisors වැනි) සමඟ **Share** කරන්න: group එකට එක් වන අයට app එක ලැබේ.',
        'එය භාවිත කිරීමට **User**, නැත්නම් edit කිරීමටද **Co-owner** තෝරන්න. App එක ඔබ මත පමණක් රඳා නොපවතින ලෙස අවම වශයෙන් එක් co-owner කෙනෙකු එක් කරන්න. **Send an email invitation** tick කරන්න.',
        'App එක share කිරීමෙන් list එක share **නොවේ**. SharePoint හි, එම group එකටම GembaFindings මත **Edit** permission දෙන්න.',
      ],
      tip: 'App එක සහ list එක සැමවිටම එකම group එක සමඟ share කළ යුතුයි.',
    },
    {
      title: 'මිනිසුන් එය භාවිත කරන්නේ කොහේද',
      body: [
        '**Teams**: Publish › Add to Teams මගින් app එක channel tab එකකට දමයි. Phones වල **Power Apps mobile**, app එක home screen එකට pin කර.',
        'Line board එකේ **web link** එකක් හෝ **QR code** එකක්. මුලින්ම floor එකේ Wi-Fi පරීක්ෂා කරන්න: app එකට connection එකක් අවශ්‍යයි.',
      ],
    },
  ],
  tasks: {
    test: {
      title: 'App එක test කරන්න: finding එකක් සටහන් කරන්න',
      steps: ['[[F5]] ඔබන්න.', '**+ New** tap කර, `Oil on the floor at L03` වැනි title එකක් type කර, අනෙක් fields පුරවා **Save** tap කරන්න.', '[[Esc]] ඔබන්න.'],
      hints: ['Save button එක මුලින්ම title එක පරීක්ෂා කරයි.', 'Preview හි save කිරීම සැබෑ list එකට ලියයි.'],
      success: 'Finding එක list එකේ ඇත: මුළු ක්‍රියාවලියම වැඩ කරයි.',
    },
    checker: {
      title: 'App checker හිස් කරන්න',
      steps: ['**App checker** (stethoscope එක) විවෘත කරන්න.', 'එක් එක් ගැටලුව නිවැරදි කරන්න: property එකට යාමට එය click කරන්න.'],
      hints: ['lblCount මුළු list එකම ගණන් කරයි: ඒ වෙනුවට galFindings.AllItems ගණන් කරන්න.', 'Icon එකකට "Back" වැනි AccessibleLabel එකක් අවශ්‍යයි.'],
      success: 'Errors නැත, warnings නැත, accessibility ගැටලු නැත.',
    },
    publish: {
      title: 'Save කර publish කරන්න',
      steps: ['[[Ctrl + S]] ඔබන්න.', '**Publish › Publish**, ඉන්පසු **Publish this version**.'],
      hints: ['වෙනස්කම් save කරන තුරු Publish අළු පාටින් පවතී.'],
      success: 'අලුත් version එක සැමට live වේ.',
    },
    share: {
      title: 'Supervisors සමඟ share කර, co-owner කෙනෙකු එක් කරන්න',
      steps: ['**Share** click කර **Line supervisors** group එක User ලෙස එක් කරන්න.', '**Kasun Perera** එක් කර **Co-owner** tick කරන්න.', '**Send an email invitation** tick කර තබා **Share** click කරන්න.'],
      hints: ['පුද්ගලයන් සහ groups සොයා ගැනීමට නමක කොටසක් type කරන්න.', 'Co-owners හට app එක edit සහ publish කළ හැක.'],
      success: 'දෙවන හිමිකරුවෙකු සමඟ group එකක් සමඟ share කළා: app එක එක් පුද්ගලයෙකු මත රඳා නොපවතී.',
    },
    list: {
      title: 'Supervisors හට list එකට access දෙන්න',
      steps: ['**SharePoint ↗** click කර, ඉන්පසු **Settings › List permissions**.', 'Grant permissions යටතේ **Line supervisors** ඇතුළත් කර, **Edit** තෝරා **Share** click කරන්න.'],
      hints: ['Read මගින් findings බැලීමට ඉඩ දෙන නමුත් එක් කිරීමට නොදේ.'],
      success: 'App එකේ සහ list එකේ එකම group එක: සැමට findings සටහන් කළ හැක.',
    },
    teams: {
      title: 'App එක Teams වෙත එක් කරන්න',
      steps: ['නැවත Studio හි, **Publish › Add to Teams**.', '**Production › Gemba walks** තෝරා **Add** click කරන්න.'],
      hints: ['Teams වෙත දැමිය හැක්කේ publish කළ app එකක් පමණි.'],
      success: 'කණ්ඩායමට දැනටමත් වැඩ කරන තැනදීම app එක හමු වේ.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: publish සහ share',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Save යනු makers සඳහා; Publish යනු users සඳහා.'],
      success: 'Test කර, live කර, නිවැරදි පුද්ගලයන් සමඟ share කළා.',
      quiz: [
        {
          q: 'ඔබ අලුත් version එකක් save කළා. එය දකින්නේ කවුද?',
          options: ['App එක share කළ සැම', 'ඔබ publish කරන තුරු ඔබ සහ co-owners පමණි', 'ඔබ නැවත share කරන තුරු කිසිවෙකු නැත'],
          why: 'Save මගින් makers සඳහා version එකක් හදයි. Publish මගින් එය සැමට live කරයි.',
        },
        {
          q: 'Version 5 හි live වී ඇති bug එකක් ඇත. ඉක්මන්ම විසඳුම කුමක්ද?',
          options: ['App එක මකන්න', 'Version history වෙතින් අවසන් හොඳ version එක නැවත publish කරන්න', 'එය භාවිත කිරීම නවත්වන ලෙස සැමගෙන් ඉල්ලන්න'],
          why: 'See all versions › පැරණි එකක් publish කරන්න: ඊළඟ වර app එක විවෘත කරන විට සැමට එය ආපසු ලැබේ.',
        },
        {
          q: 'ඔබ app එක Line supervisors සමඟ share කළ නමුත් ඔවුන්ට කිසිදු finding එකක් නොපෙනේ. ඇයි?',
          options: ['ඔවුන්ට Power Apps Premium අවශ්‍යයි', 'List එක ඔවුන් සමඟ share කර නැත: SharePoint හි ඔවුන්ට access දෙන්න', 'ඔවුන් app එකක් install කළ යුතුයි'],
          why: 'App එක share කිරීමෙන් එහි data share නොවේ. එම පුද්ගලයන්ටම list එක මත permission අවශ්‍යයි (findings එක් කිරීමට Edit).',
        },
      ],
    },
  },
  msgs: PA_MSGS,
};

export default c5;
