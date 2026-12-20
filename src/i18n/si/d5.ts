import type { ModuleSi } from '../course';
import { PC_MSGS } from './pc-msgs';

const d5: ModuleSi = {
  title: 'ආරක්ෂිතව සිටීම සහ උදව් ලබා ගැනීම',
  tagline: 'ව්‍යාජ sign-ins සහ scams, MFA, updates සහ antivirus, IT සඳහා screenshots',
  learn: [
    {
      title: 'Phishing සහ ව්‍යාජ sign-in pages',
      body: [
        '**Phishing** මගින් ඔබව රවටා ඔබේ password එක ලබා ගනී, බොහෝ විට හදිසි බවක් හඟවන email එකකින්: ඔබේ mailbox එක පිරී ඇත, parcel එකක් බලා සිටී, ඔබේ account එක වසා දමනු ඇත.',
        'ඕනෑම තැනක sign in වීමට පෙර address එක කියවන්න. Microsoft sign-ins ඇත්තේ **login.microsoftonline.com** හෝ **microsoft.com** මත ය. පළමු තනි / එකට පෙර ඇති කොටස බලන්න.',
        'සැකයක් ඇත්නම් click නොකරන්න. Favourite එකකින් ඔබම site එක විවෘත කරන්න, නැත්නම් IT ගෙන් අසන්න.',
      ],
      tip: 'Padlock එකෙන් කියන්නේ සම්බන්ධතාවය පෞද්ගලික බව පමණි. Scam sites වලද padlocks ඇත.',
    },
    {
      title: 'Scam pop-ups',
      body: [
        'ඔබේ පරිගණකය ආසාදිත බව කියන, ශබ්ද නඟන සහ call කිරීමට phone අංකයක් දෙන page එකක් **scam** එකකි. සැබෑ අනතුරු ඇඟවීම් කිසිදා call කරන්න කියා නොඉල්ලයි.',
        'එහි කිසිවක් click නොකරන්න. Tab එක වසන්න (× හෝ [[Ctrl + W]]). එය වැසෙන්නේ නැත්නම්, Edge වසන්න, නැත්නම් IT ගෙන් අසන්න.',
      ],
    },
    {
      title: 'Multi-factor authentication',
      body: [
        '**MFA** සෑම sign-in එකක්ම ඔබේ phone එකෙන් approve කරන්න කියා ඉල්ලයි. Request එකක් approve කරන්න **ඔබ** දැන් sign in වන විට පමණි.',
        'අනපේක්ෂිත request එකක් යනු වෙනත් කෙනෙකු සතුව ඔබේ password එක ඇති බවයි. **No, it’s not me** තෝරා, එය report කර, ඔබේ password එක වෙනස් කරන්න.',
      ],
    },
    {
      title: 'Updates සහ antivirus',
      body: [
        '**Windows Update** ආරක්ෂක සිදුරු වසයි. එය restart එකක් ඉල්ලන විට, ඔබේ වැඩ save කර ඉක්මනින් restart කරන්න.',
        '**Windows Security** ඔබව malware වලින් ආරක්ෂා කරයි. Real-time protection සෑම විටම **on** විය යුතුයි. Settings › Privacy & security › Windows Security.',
        'නොදන්නා sites වල programs කිසිදා run නොකරන්න. SmartScreen “Windows protected your PC” කියන්නේ නම්, **Don’t run** තෝරන්න.',
      ],
    },
    {
      title: 'IT ගෙන් උදව් ලබා ගැනීම',
      body: [
        'IT වෙත **ඔබ කරමින් සිටියේ කුමක්ද**, **සිදු වූයේ කුමක්ද**, සහ **අනෙක් අයටද** එම ගැටලුව තිබේද කියා කියන්න. Error එකේ screenshot එකක් ඕනෑම විස්තරයකට වඩා වැඩි යමක් කියයි.',
        '[[Win + Shift + S]] screenshot එකක් ගනී: ඔබට අවශ්‍ය කොටස වටා drag කරන්න. එය copy වී ඇති නිසා, [[Ctrl + V]] මගින් Teams හෝ email එකකට paste කරයි.',
      ],
      keys: ['Screenshot (Snipping Tool)', 'Screenshot (බොහෝ පරිගණකවල)', 'Screenshot එක paste කිරීම', 'Clipboard history: කලින් copy කළ දෙයක් paste කිරීම'],
    },
  ],
  tasks: {
    phish: {
      title: 'ව්‍යාජ sign-in page එක වසන්න',
      steps: ['Edge හි tabs තුනක් විවෘතව ඇත. **Sign in to your account** tab එක බලා එහි address එක කියවන්න.', 'Sign in නොවන්න. Tab එක වසන්න: tab එකේ ×, නැත්නම් [[Ctrl + W]].'],
      hints: ['Address එක microsoft-login.account-verify.co ය: site එක account-verify.co මිස Microsoft නොවේ.', 'එහි close button එක බැලීමට tab එකක් මතට mouse එක ගෙනයන්න.'],
      success: 'Password එකක් type කිරීමට පෙර address එක කියවන්න. එම එක් පුරුද්ද බොහෝ phishing නවත්වයි.',
    },
    scam: {
      title: 'Scam අනතුරු ඇඟවීම click නොකර වසන්න',
      steps: ['**Security warning** tab එකට යන්න.', 'Page එකේ කිසිවක් click නොකරන්න. Tab එකේ × මගින්, නැත්නම් [[Ctrl + W]] මගින් tab එක වසන්න.'],
      hints: ['Close button එක ඇත්තේ address bar එකට ඉහළින් ඇති tab එකේ ය: page එකේ නොවේ.', 'සැබෑ අනතුරු ඇඟවීම් කිසිදා call කිරීමට අංකයක් නොදේ.'],
      success: 'Scam pages ඔබ click කිරීමට හෝ call කිරීමට බලාපොරොත්තු වේ. Tab එක වැසීමෙන් එය අවසන් වේ.',
    },
    mfa: {
      title: 'අනපේක්ෂිත sign-in request එක ප්‍රතික්ෂේප කරන්න',
      steps: ['ඔබේ phone එක අසයි: “Are you trying to sign in?” ඔබ එසේ කරන්නේ නැත.', '**No, it’s not me** තෝරා, ඉන්පසු **Report**.'],
      hints: ['Phone එක ඇත්තේ තිරයේ ඉහළ-දකුණේ ය.', 'අනපේක්ෂිත request එකක් යනු වෙනත් කෙනෙකු ඔබේ password එක දන්නා බවයි.'],
      success: 'ප්‍රතික්ෂේප කර report කළා. අදම ඔබේ password එකද වෙනස් කරන්න.',
    },
    update: {
      title: 'බලා සිටින update එක install කරන්න',
      steps: ['**Settings › Windows Update** විවෘත කරන්න ([[Win + I]]).', '**Restart now** click කරන්න.', 'ඔබේ PIN එකෙන් (`1234`) නැවත sign in වන්න.'],
      hints: ['Windows Update ඇත්තේ වම් පැත්තේ ලැයිස්තුවේ පහළින් ය.', 'නැත්නම් Start හි update search කරන්න.'],
      success: 'යාවත්කාලීනයි. Updates, ප්‍රහාරකයන් භාවිත කරන සිදුරු වසයි.',
    },
    protect: {
      title: 'Real-time protection නැවත on කරන්න',
      steps: ['**Settings › Privacy & security › Windows Security** විවෘත කරන්න.', '**Real-time protection** on කරන්න.'],
      hints: ['නැත්නම් Settings හි security search කරන්න.', 'එය on වූ විට රතු පණිවිඩය කොළ පාට වේ.'],
      success: 'ආරක්ෂිතයි. එය නිතර තනිවම off වන්නේ නම්, IT වෙත කියන්න.',
    },
    report: {
      title: 'Error එකක screenshot එකක් IT වෙත යවන්න',
      steps: ['Desktop එකේ **Downtime report** double-click කර, Excel අසන විට **Yes** තෝරන්න. එය error එකක් පෙන්වයි.', 'Error එකේ screenshot එකක් ගන්න: [[Win + Shift + S]], ඉන්පසු එය වටා drag කරන්න (නැත්නම් Window තෝරා එය click කරන්න).', '**Teams** විවෘත කර, **IT Help Desk** වෙත ගොස්, [[Ctrl + V]] ඔබා, ගැටලුව විස්තර කර **Send** ඔබන්න.'],
      hints: ['තිරයේ keyboard එකේ: ⊞, Shift, ඉන්පසු S.', 'ඔබ කරමින් සිටියේ කුමක්ද සහ සිදු වූයේ කුමක්ද කියන්න: “I opened the downtime report and Excel says it can’t open it.”'],
      success: 'Screenshot එකක් සහ “මා කළ දේ, සිදු වූ දේ” මගින් IT හට ඉක්මනින් එය විසඳිය හැක.',
    },
    passwords: {
      title: 'ඉක්මන් පරීක්ෂාව: passwords',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['දිග, බුද්ධිමත් බවට වඩා හොඳයි.'],
      success: 'දිගු passphrases, කිසිවෙකු සමඟ බෙදා නොගත්.',
      quiz: [
        {
          q: 'වඩාත්ම ශක්තිමත් password එක කුමක්ද?',
          options: ['Sam1990', 'P@ssw0rd!', 'blue kettle under seven lamps'],
          why: 'උපක්‍රමවලට වඩා දිග වැදගත්. අහඹු වචන හතරක් හෝ වැඩි ගණනකින් යුත් passphrase එකක් දිගු, ශක්තිමත් සහ මතක තබා ගැනීමට පහසුයි.',
        },
        {
          q: '“IT” ලෙස කෙනෙක් call කර ඔබේ account එක හදන්න ඔබේ password එක ඉල්ලයි. ඔබ කරන්නේ කුමක්ද?',
          options: ['එය දෙන්න: ඔවුන් IT ය', 'එපා කියා, call එක විසන්ධි කර ඔබම එය IT වෙත report කරන්න', 'ඒ වෙනුවට ඔබේ PIN එක දෙන්න'],
          why: 'සැබෑ IT කිසිදා ඔබේ password එක හෝ sign-in code එකක් නොඉල්ලයි. Call එක විසන්ධි කර IT help page එක හෝ Teams හරහා එය report කරන්න.',
        },
      ],
    },
    usb: {
      title: 'ඉක්මන් පරීක්ෂාව: USB stick එකක්',
      steps: ['ප්‍රශ්නයට පිළිතුරු දෙන්න.'],
      hints: ['USB stick එකක් එහෙ මෙහෙ දමා යන්නේ කවුද?'],
      success: 'නොදන්නා drives යන්නේ IT වෙතයි, ඔබේ පරිගණකයට නොවේ.',
      quiz: [
        {
          q: 'ඔබට car park එකේදී USB stick එකක් හමු වෙයි. ඔබ කරන්නේ කුමක්ද?',
          options: ['එහි අයිතිකරු කවුදැයි සොයා ගැනීමට එය plug කරන්න', 'Plug නොකර එය IT හෝ security වෙත භාර දෙන්න', 'එය තබා ගන්න'],
          why: 'ප්‍රහාරකයන් මිනිසුන්ට හමු වීමට ආසාදිත USB sticks දමා යයි. ඔබ නොදන්නා drive එකක් කිසිදා plug නොකරන්න.',
        },
      ],
    },
    address: {
      title: 'ඉක්මන් පරීක්ෂාව: ව්‍යාජ addresses',
      steps: ['ප්‍රශ්න දෙකට පිළිතුරු දෙන්න.'],
      hints: ['පළමු තනි / එක සොයා එයට පෙර ඇති කොටස කියවන්න.'],
      success: 'සැබෑ domain එක කියවන්න, ඔබව රැවටුවා නම් ඉක්මනින් ක්‍රියා කරන්න.',
      quiz: [
        {
          q: 'Email එකක් කියන්නේ ඔබේ mailbox එක පිරී ඇති බවයි: “Sign in at microsoft-support.account-check.com”. එය Microsoft ද?',
          options: ['ඔව්: එහි microsoft කියා ඇත', 'නැත: site එක account-check.com ය', 'Padlock එකක් ඇත්නම් ඔව්'],
          why: 'සැබෑ site එක පළමු තනි / එකට පෙර ඇති කොටසයි: account-check.com. ඕනෑම කෙනෙකුට ඉදිරියෙන් “microsoft” දැමිය හැක.',
        },
        {
          q: 'ඔබ link එකක් click කර ව්‍යාජ page එකක ඔබේ password එක type කළා. දැන් කුමක්ද?',
          options: ['කිසිවක් නැත: බොහෝ විට කමක් නැත', 'වහාම ඔබේ password එක වෙනස් කර IT වෙත කියන්න', 'සිදු වන දේ බලා සිටින්න'],
          why: 'වහාම password එක වෙනස් කරන්න (සැබෑ site එකෙන්), ඔබේ account එක පරීක්ෂා කිරීමට හැකි වන සේ IT වෙත කියන්න.',
        },
      ],
    },
  },
  msgs: PC_MSGS,
};

export default d5;
